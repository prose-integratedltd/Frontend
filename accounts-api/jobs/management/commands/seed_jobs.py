# jobs/management/commands/seed_jobs.py
import random
from datetime import timedelta

from django.core.management.base import BaseCommand
from django.db import transaction
from django.utils import timezone
from django.contrib.auth import get_user_model

from faker import Faker

from jobs.models import (
    Job, SeaClearingDetails, AirClearingDetails, TransportationDetails,
    PackingDetails, CarHireDetails, LetterDeliveryDetails, OtherJobDetails,
    Item, UpdateLog, Note, DeliveryLocation,
)
from clients.models import Client

User = get_user_model()
fake = Faker()

JOB_TYPE_WEIGHTS = {
    "sea": 20, "air": 20, "transport": 20, "packing": 10,
    "car_hire": 15, "letter_delivery": 10, "others": 5,
}
STATUS_WEIGHTS = {
    "pending": 20, "in_progress": 30, "on_hold": 10,
    "completed": 35, "cancelled": 5,
}
VEHICLES = ["sedan", "suv", "pickup", "bus", "luxury", "van", "truck", "other"]
AIRLINES = ["Emirates", "Qatar Airways", "British Airways", "Ethiopian Airlines", "Turkish Airlines"]


def weighted_choice(weights: dict) -> str:
    return random.choices(list(weights.keys()), weights=list(weights.values()), k=1)[0]


class Command(BaseCommand):
    help = "Seed the database with fake Job records across all job types."

    def add_arguments(self, parser):
        parser.add_argument("--count", type=int, default=1000)
        parser.add_argument("--batch-size", type=int, default=100)

    def handle(self, *args, **options):
        count = options["count"]
        batch_size = options["batch_size"]

        user = User.objects.first()
        clients = list(Client.objects.all()[:50])
        if not clients:
            self.stdout.write(self.style.WARNING("No clients found — creating 20 fake clients."))
            clients = self._seed_clients()

        self.stdout.write(f"Seeding {count} jobs...")

        created_total = 0
        with transaction.atomic():
            for offset in range(0, count, batch_size):
                batch = min(batch_size, count - offset)
                self._seed_batch(batch, clients, user)
                created_total += batch
                self.stdout.write(f"  {created_total}/{count}")

        self.stdout.write(self.style.SUCCESS(f"Done. Created {created_total} jobs."))

    def _seed_clients(self):
        clients = [
            Client(
                client_name=fake.company(),
                client_email=fake.company_email(),
            )
            for _ in range(20)
        ]
        Client.objects.bulk_create(clients)
        return list(Client.objects.all()[:20])

    def _seed_batch(self, n, clients, user):
        # Job rows can't use bulk_create cleanly here because job_id needs the
        # model's own save()-time sequence generation per job_type — so jobs
        # are created individually per batch, but details/items/notes/logs
        # are still bulk_created to keep this fast at 1000+ rows.
        jobs = []
        for _ in range(n):
            job_type = weighted_choice(JOB_TYPE_WEIGHTS)
            status = weighted_choice(STATUS_WEIGHTS)
            created_at = fake.date_time_between(start_date="-1y", end_date="now", tzinfo=timezone.get_current_timezone())

            job = Job.objects.create(
                job_type=job_type,
                client=random.choice(clients),
                po_number=fake.bothify("PO-####??") if random.random() > 0.3 else None,
                invoice_id=fake.bothify("INV-######") if random.random() > 0.5 else None,
                status=status,
                description=fake.sentence(nb_words=10),
                created_by=user,
                updated_by=user,
                completed_at=created_at + timedelta(days=random.randint(1, 14)) if status == "completed" else None,
            )
            # created_at has auto_now_add — backfill for spread-out seed data
            Job.objects.filter(pk=job.pk).update(created_at=created_at)
            jobs.append(job)

        self._seed_details(jobs)
        self._seed_items(jobs)
        self._seed_notes_and_logs(jobs)

    def _seed_details(self, jobs):
        sea, air, transport, packing, car_hire, letter, other = [], [], [], [], [], [], []

        for job in jobs:
            if job.job_type == "sea":
                sea.append(SeaClearingDetails(
                    job=job,
                    bl_number=fake.bothify("BL######"),
                    shipping_date=fake.date(),
                    container_number=fake.bothify("CONT#######"),
                    vessel_name=fake.word().capitalize() + " Voyager",
                    port_of_loading=fake.city(),
                    port_of_discharge="Lagos",
                    pre_alert=random.random() > 0.5,
                    eta=fake.date_between(start_date="-30d", end_date="+30d"),
                    weight=round(random.uniform(100, 20000), 3),
                ))
            elif job.job_type == "air":
                air.append(AirClearingDetails(
                    job=job,
                    awb_number=fake.bothify("###-########"),
                    airline=random.choice(AIRLINES),
                    flight_number=fake.bothify("??####"),
                    origin_airport=fake.city(),
                    destination_airport="Abuja (ABV)",
                    pre_alert=random.random() > 0.5,
                    eta=fake.date_between(start_date="-30d", end_date="+30d"),
                    weight=round(random.uniform(1, 2000), 3),
                    pieces=random.randint(1, 50),
                ))
            elif job.job_type == "transport":
                transport.append(TransportationDetails(
                    job=job,
                    delivery_location=fake.address(),
                    pickup_location=fake.address(),
                    pickup_date=fake.date_time_between(start_date="-30d", end_date="+30d"),
                    vehicle_type=random.choice(VEHICLES),
                    driver_name=fake.name(),
                    driver_phone=fake.phone_number()[:20],
                    distance_km=round(random.uniform(5, 800), 2),
                    ton=round(random.uniform(0.5, 30), 2),
                ))
            elif job.job_type == "packing":
                packing.append(PackingDetails(
                    job=job,
                    delivery_location=fake.address(),
                    pickup_location=fake.address(),
                    pickup_date=fake.date_time_between(start_date="-30d", end_date="+30d"),
                    includes_fragile=random.random() > 0.6,
                    special_instructions=fake.sentence() if random.random() > 0.5 else "",
                ))
            elif job.job_type == "car_hire":
                round_trip = random.random() > 0.5
                start = fake.date_time_between(start_date="-30d", end_date="+30d")
                car_hire.append(CarHireDetails(
                    job=job,
                    pickup_location=fake.address(),
                    dropoff_location=fake.address(),
                    vehicle_type=random.choice(VEHICLES),
                    round_trip=round_trip,
                    trip_start_date=start,
                    trip_end_date=start + timedelta(days=random.randint(1, 7)) if round_trip else None,
                    driver_name=fake.name(),
                    daily_rate=round(random.uniform(15000, 80000), 2),
                    total_days=random.randint(1, 7),
                ))
            elif job.job_type == "letter_delivery":
                letter.append(LetterDeliveryDetails(
                    job=job,
                    pickup_location=fake.address(),
                    pickup_date=fake.date_time_between(start_date="-30d", end_date="+30d"),
                    recipient_name=fake.name(),
                    recipient_phone=fake.phone_number()[:20],
                    courier=random.choice(["DHL", "FedEx", "In-house rider"]),
                    is_delivered=random.random() > 0.3,
                ))
            elif job.job_type == "others":
                other.append(OtherJobDetails(
                    job=job,
                    service_name=fake.bs().capitalize(),
                    service_date=fake.date_time_between(start_date="-30d", end_date="+30d"),
                    location=fake.address(),
                    contact_person=fake.name(),
                    contact_phone=fake.phone_number()[:20],
                    special_requirements=fake.sentence() if random.random() > 0.6 else "",
                ))

        SeaClearingDetails.objects.bulk_create(sea)
        AirClearingDetails.objects.bulk_create(air)
        TransportationDetails.objects.bulk_create(transport)
        PackingDetails.objects.bulk_create(packing)
        CarHireDetails.objects.bulk_create(car_hire)
        LetterDeliveryDetails.objects.bulk_create(letter)
        OtherJobDetails.objects.bulk_create(other)

    def _seed_items(self, jobs):
        items, locations = [], []
        for job in jobs:
            if random.random() > 0.4:  # not every job has line items
                continue
            job_items = []
            for _ in range(random.randint(1, 5)):
                job_items.append(Item(
                    job=job,
                    description=fake.catch_phrase(),
                    qty=round(random.uniform(1, 100), 3),
                    unit=random.choice(["pcs", "ctn", "kg", "bag"]),
                    weight_kg=round(random.uniform(0.5, 500), 3),
                ))
            items.extend(job_items)

        Item.objects.bulk_create(items)

        # A slice of items get a delivery location, per the item-scoped
        # location redesign; job-level locations (item=None) fill the rest.
        for job in jobs:
            if random.random() > 0.5:
                job_items = [i for i in items if i.job_id == job.id]
                target_item = random.choice(job_items) if job_items and random.random() > 0.5 else None
                locations.append(DeliveryLocation(
                    job=job,
                    item=target_item,
                    address=fake.address(),
                    city=fake.city(),
                    state=fake.state(),
                    latitude=fake.latitude(),
                    longitude=fake.longitude(),
                    contact_name=fake.name(),
                    contact_phone=fake.phone_number()[:20],
                    is_primary=True,
                ))

        DeliveryLocation.objects.bulk_create(locations)

    def _seed_notes_and_logs(self, jobs):
        notes, logs = [], []
        for job in jobs:
            for _ in range(random.randint(0, 3)):
                notes.append(Note(job=job, comment=fake.sentence(nb_words=15)))
            for _ in range(random.randint(0, 2)):
                logs.append(UpdateLog(
                    job=job,
                    title=fake.catch_phrase(),
                    description=fake.paragraph(nb_sentences=2),
                    is_milestone=random.random() > 0.8,
                    is_completed=random.random() > 0.7,
                    is_external=random.random() > 0.6,
                ))

        Note.objects.bulk_create(notes)
        UpdateLog.objects.bulk_create(logs)