from django.db import models
from django.utils import timezone
from django.core.validators import MaxValueValidator, MinValueValidator
from decimal import Decimal
from datetime import timedelta
from clients.models import Client
from .constants import DEPARTMENT_CHOICES
from django.contrib.auth import get_user_model

from core.utils import get_current_vat_rate

User = get_user_model()


class InvoiceNumberConfig(models.Model):
    starting_serial = models.PositiveIntegerField(default=1)
    config_year = models.PositiveIntegerField(
        help_text="The year this starting serial applies to"
    )
    updated_at = models.DateTimeField(auto_now=True)
    updated_by = models.ForeignKey(
        User, on_delete=models.SET_NULL, null=True, blank=True
    )

    @classmethod
    def get_starting_serial(cls):
        current_year = timezone.now().year
        config = cls.objects.filter(config_year=current_year).first()
        return config.starting_serial if config else 1


class Invoice(models.Model):
    """Invoice Model with auto-generated invoice numbers"""

    STATUS_CHOICES = [
        ("draft", "Draft"),
        ("submitted", "Submitted"),
        ("paid", "Paid"),
        ("cancelled", "Cancelled"),
        ("overdue", "Overdue"),
        ("critical_overdue", "Critical Overdue"),
    ]

    CURRENCY_CHOICES = [
        ("USD", "Us Dollars"),
        ("NGN", "Nigerian Naira"),
        ("EUR", "EURO"),
        ("GBP", "British Pound"),
    ]

    invoice_number = models.CharField(
        max_length=20,
        unique=True,
        editable=False,
        help_text="Auto-generated: INVPI{YY}{SERIAL}",
        primary_key=True,
    )
    po_number = models.CharField(
        max_length=50, blank=True, null=True, help_text="Purchase Order number"
    )
    description = models.TextField(help_text="Invoice description or items")
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default="draft")
    created_at = models.DateTimeField(auto_now_add=True)
    submitted_at = models.DateTimeField(
        null=True, blank=True, help_text="Date when invoice was submitted"
    )
    due_date = models.DateField(
        null=True,
        blank=True,
        help_text="Payment due date (auto-set to 30 days after submission)",
    )

    paid_date = models.DateField(
        null=True, blank=True, help_text="Date when invoice was paid"
    )
    client = models.ForeignKey(Client, on_delete=models.SET_NULL, null=True)
    subtotal = models.DecimalField(
        max_digits=10, decimal_places=2, default=Decimal("0.00"), editable=False
    )
    vat_rate = models.DecimalField(
        max_digits=5,
        decimal_places=3,
        default=Decimal("0.000"),
        editable=False,
    )
    vat_amount = models.DecimalField(
        max_digits=10,
        decimal_places=2,
        default=Decimal("0.00"),
        editable=False,
    )
    amount = models.DecimalField(
        max_digits=10,
        decimal_places=2,
        validators=[MinValueValidator(Decimal("0.00"))],
        default=Decimal("0.00"),
        help_text="Total amount including VAT",
    )
    currency = models.CharField(
        max_length=3,
        choices=CURRENCY_CHOICES,
        default="NGN",
        help_text="Invoice Currency",
    )
    created_by = models.ForeignKey(User, on_delete=models.CASCADE)
    department = models.CharField(
        max_length=10, choices=DEPARTMENT_CHOICES, null=True, blank=True
    )
    job_id = models.CharField(max_length=100, null=True, blank=True)
    job_type = models.CharField(max_length=50, null=True, blank=True)

    class Meta:
        ordering = ["-created_at"]
        verbose_name = "Invoice"
        verbose_name_plural = "Invoices"

    def __str__(self):
        return f"{self.invoice_number} - {self.client.client_name}"

    def save(self, *args, **kwargs):
        """Override save to auto-generate invoice number and set due date"""
        if not self.invoice_number:
            self.invoice_number = self._generate_invoice_number()

            vat = get_current_vat_rate()

            if not vat:
                raise ValueError("No active VAT rate found")
            self.vat_rate = vat.rate

        if self.submitted_at and not self.due_date:
            self.due_date = (self.submitted_at + timedelta(days=30)).date()

        # Auto-update overdue status
        self._update_overdue_status()

        super().save(*args, **kwargs)

    def calculate_subtotal(self):
        total = self.line_items.aggregate(total=models.Sum("amount"))[
            "total"
        ] or Decimal("0.00")
        return total

    def calculate_vat(self, subtotal: Decimal):
        if not self.client or not self.client.requires_vat:
            return Decimal("0.00")
        return (subtotal * self.vat_rate).quantize(Decimal("0.01"))

    def update_amount(self):
        """Update the invoice amount"""
        subtotal = self.calculate_subtotal()
        vat = self.calculate_vat(subtotal)

        self.subtotal = subtotal
        self.vat_amount = vat
        self.amount = subtotal + vat

        self.save(update_fields=["subtotal", "vat_amount", "amount"])

    def _generate_invoice_number(self):
        """Generate invoice number in format PI{YY}{SERIAL}"""
        from django.db.models import Max
        import re
        from .models import InvoiceNumberConfig

        current_year = timezone.now().year
        year_suffix = str(current_year)[-2:]
        year_prefix = f"PI{year_suffix}"

        last_invoice = Invoice.objects.filter(
            invoice_number__startswith=year_prefix
        ).aggregate(Max("invoice_number"))["invoice_number__max"]

        starting_serial = InvoiceNumberConfig.get_starting_serial()

        if last_invoice:
            match = re.search(rf"PI{year_suffix}(\d+)", last_invoice)

            if match:
                last_serial = int(match.group(1))
                new_serial = max(last_serial + 1, starting_serial)
            else:
                new_serial = starting_serial
        else:
            new_serial = starting_serial

        return f"{year_prefix}{new_serial:05d}"

    def submit(self):
        """Mark invoice as submitted and set due date"""
        if self.status == "draft":
            self.status = "submitted"
            self.submitted_at = timezone.now()
            self.due_date = (timezone.now() + timedelta(days=30)).date()
            self.save()

    def mark_as_paid(self):
        """Mark invoice as paid"""
        if self.status in ["submitted", "overdue", "critical_overdue"]:
            self.status = "paid"
            self.paid_date = timezone.now()
            self.save()
            return True
        return False

    @property
    def is_paid(self):
        return self.status == "paid"

    def _update_overdue_status(self):
        """Auto-update status based on due date"""
        if (
            self.status in ["submitted", "overdue", "critical_overdue"]
            and self.due_date
        ):
            today = timezone.now().date()
            days_overdue = (today - self.due_date).days

            if days_overdue >= 60:
                self.status = "critical_overdue"
            elif days_overdue >= 30:
                self.status = "overdue"
            elif days_overdue < 0:
                # Not yet overdue, keep as submitted
                if self.status in ["overdue", "critical_overdue"]:
                    self.status = "submitted"

    @property
    def days_until_due(self):
        """Calculate days until due date"""
        if not self.due_date:
            return None
        today = timezone.now().date()
        delta = self.due_date - today
        return delta.days

    @property
    def days_overdue(self):
        """Calculate how many days overdue (returns 0 if not overdue)"""
        if not self.due_date:
            return 0
        today = timezone.now().date()
        if today > self.due_date:
            return (today - self.due_date).days
        return 0

    @property
    def is_draft(self):
        return self.status == "draft"

    @property
    def is_submitted(self):
        return self.status == "submitted"

    @property
    def is_paid(self):
        return self.status == "paid"

    @property
    def is_overdue(self):
        return self.status == "overdue"

    @property
    def is_critical_overdue(self):
        return self.status == "critical_overdue"

    @classmethod
    def update_all_overdue_statuses(cls):
        """
        Batch update all invoice overdue statuses.
        Call this from a scheduled task (cron/celery) daily.
        """
        invoices = cls.objects.filter(
            status__in=["submitted", "overdue", "critical_overdue"]
        ).exclude(due_date__isnull=True)

        updated_count = 0
        for invoice in invoices:
            old_status = invoice.status
            invoice._update_overdue_status()
            if old_status != invoice.status:
                invoice.save(update_fields=["status"])
                updated_count += 1

        return updated_count


class InvoiceLineItem(models.Model):
    """Line Items"""

    invoice = models.ForeignKey(
        Invoice, on_delete=models.CASCADE, related_name="line_items"
    )
    description = models.TextField(help_text="Description of the service")
    quantity = models.DecimalField(
        max_digits=10,
        decimal_places=2,
        default=1,
        validators=[MinValueValidator(Decimal("0.01"))],
        help_text="Quantity",
    )
    unit_price = models.DecimalField(
        default=1,
        max_digits=10,
        decimal_places=2,
        validators=[MinValueValidator(Decimal("0.01"))],
        help_text="Price per unit",
    )
    amount = models.DecimalField(
        max_digits=10,
        decimal_places=2,
        validators=[MinValueValidator(Decimal("0.01"))],
        help_text="Total amount",
        editable=False,
    )

    order = models.PositiveIntegerField(default=0, help_text="Display order")

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["created_at"]
        verbose_name = "Invoice Line Item"
        verbose_name_plural = "Invoice Line Items"

    def __str__(self):
        return f"{self.invoice.invoice_number} - {self.description[:50]}"

    def save(self, *args, **kwargs):
        """Update amount before saving"""

        self.amount = self.quantity * self.unit_price

        super().save(*args, **kwargs)
        # Update invoice total
        self.invoice.update_amount()


class InvoiceCOD(models.Model):
    """
    Stores the Commission on Disbursement(COD) calculation for an invoice.

    The pattern (matching the Excel):
      third_party_total  = sum of all InvoiceCOAParty.amount values
      cod_amount         = third_party_total x (percentage / 100)

    cod_amount is what gets added as a line-item on the invoice.
    The raw third-party charges are for reference only.
    """

    invoice = models.OneToOneField(
        "Invoice",
        on_delete=models.CASCADE,
        related_name="cod",
        primary_key=True,
    )
    percentage = models.DecimalField(
        max_digits=6,
        decimal_places=3,
        validators=[
            MinValueValidator(Decimal("0.001")),
            MaxValueValidator(Decimal("100")),
        ],
        help_text="Agency percentage applied to total third-party charges (e.g. 7.000)",
    )
    third_party_total = models.DecimalField(
        max_digits=14,
        decimal_places=2,
        default=Decimal("0.00"),
        editable=False,
        help_text="Sum of all third-party party amounts (auto-calculated)",
    )
    cod_amount = models.DecimalField(
        max_digits=14,
        decimal_places=2,
        default=Decimal("0.00"),
        editable=False,
        help_text="percentage x third_party_total / 100 — added to invoice",
    )
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        verbose_name = "Invoice COD"
        verbose_name_plural = "Invoice CODs"

    def __str__(self):
        return f"COD for {self.invoice_id} — {self.percentage}% = {self.cod_amount}"

    def get_sum_total(self):
        return self.third_party_total + self.cod_amount

    def recalculate(self):
        """Recompute totals from related InvoiceCODParty rows and save."""
        total = self.parties.aggregate(total=models.Sum("amount"))["total"] or Decimal(
            "0.00"
        )

        self.third_party_total = total
        self.cod_amount = (total * self.percentage / Decimal("100")).quantize(
            Decimal("0.01")
        )
        self.save(update_fields=["third_party_total", "cod_amount", "updated_at"])

        # Push the COD amount into the invoice as a dedicated line item
        self._sync_invoice_line_item()

    def _sync_invoice_line_item(self):
        """
        Keep a single 'COD' line item on the parent invoice in sync.
        Creates it on first call; updates it on subsequent calls.
        """
        from .models import InvoiceLineItem  # avoid circular at module level

        description = (
            f"Commission on disbursement ({self.percentage}% of third-party charges)"
        )
        line_item, _ = InvoiceLineItem.objects.update_or_create(
            invoice=self.invoice,
            # use a sentinel description so we can find it again
            description__startswith="Commission on Disbursement (",
            defaults={
                "description": description,
                "quantity": Decimal("1.00"),
                "unit_price": self.cod_amount,
                "order": 9999,  # display last
            },
        )
        line_item, _ = InvoiceLineItem.objects.update_or_create(
            invoice=self.invoice,
            # use a sentinel description so we can find it again
            description__startswith="Third Party Charges",
            defaults={
                "description": "Third Party Charges",
                "quantity": Decimal("1.00"),
                "unit_price": self.third_party_total,
                "order": 9999,  # display last
            },
        )


class InvoiceCODParty(models.Model):
    """
    A single third-party charge entry within an InvoiceCOA.
    e.g.  name='NAFDAC',  amount=172_661.25
    """

    cod = models.ForeignKey(
        InvoiceCOD, on_delete=models.CASCADE, related_name="parties", null=True
    )
    name = models.CharField(
        max_length=200,
        help_text="Third-party name (e.g. NAFDAC, NAHCO, FAAN)",
    )
    amount = models.DecimalField(
        max_digits=14,
        decimal_places=2,
        validators=[MinValueValidator(Decimal("0.01"))],
        help_text="Charge amount in invoice currency",
    )
    order = models.PositiveSmallIntegerField(default=0)

    class Meta:
        ordering = ["order", "pk"]
        verbose_name = "COD Party"
        verbose_name_plural = "COD Parties"

    def __str__(self):
        return f"{self.name}: {self.amount}"
