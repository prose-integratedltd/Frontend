
DEPARTMENT_CHOICES = (
    ("ADM", "Administration"),
    ("TRN", "Transport"),
    ("HR", "Human Resources"),
    ("IT", "Information Technology"),
    ("FIN", "Finance"),
    ("MKT", "Marketing"),
    ("WRH", "Warehouse"),
    ("MDL", "Medical Logistics"),
)

CATEGORY_INITIALS = {
    "sea": "SC",
    "air": "AC",
    "transport": "TR",
    "packing": "PM",
    "car_hire": "CH",
    "letter_delivery": "LD",
    "others": "OTH",
}

DOCUMENT_TYPES = [
    ("LOA", "Letter of Authority"),
    ("bl", "Bill of Lading (BL)"),
    ("awb", "Air Waybill (AWB)"),
    ("invoice", "Invoice"),
    ("receipt", "Receipt"),
    ("pre_alert", "Pre-Alert Document"),
    ("packing_list", "Packing List"),
    ("certificate", "Certificate"),
    ("POD", "Proof of Delivery"),
    ("other", "Other"),
]

# Shared Choices
JOB_TYPE_CHOICES = (
    ("sea", "Sea Clearing"),
    ("air", "Air clearing"),
    ("transport", "Transport"),
    ("packing", "Packing & Moving"),
    ("car_hire", "Car Hire"),
    ("letter_delivery", "Letter Delivery"),
    ("others", "others"),
)


JOB_STATUS_CHOICES = (
    ("pending", "Pending"),
    ("in_progress", "In Progress"),
    ("on_hold", "On Hold"),
    ("completed", "Completed"),
    ("cancelled", "Cancelled"),
)
