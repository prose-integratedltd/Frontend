import random
from django.core.management.base import BaseCommand
from django.contrib.auth import get_user_model
from django.db import transaction
from django.utils import timezone

from jobs.models.constants import JobType, JobStatus
from jobs.models.job import Job
from jobs.models.sea import SeaClearingJob
from jobs.models.air import AirClearingJob
from jobs.models.transport import TransportJob
from jobs.models.packing import PackingMovingJob
from jobs.models.car_hire import CarHireJob
from jobs.models.letter import LetterDeliveryJob
from jobs.models.item import Item
from jobs.models.delivery_location import DeliveryLocation, LocationType
from jobs.utils.generators import JobNumberGenerator

User = get_user_model()


class Command(BaseCommand):
    help = "Seeds the database with 1,000 highly realistic polymorphic job operational entries"

    def handle(self, *args, **options):
        self.stdout.write(self.style.WARNING("Initializing operational database seed pipeline..."))

        system_user, _ = User.objects.get_or_create(
            email="seed_agent@enterprise.com",
            defaults={
                "is_staff": True,
                "first_name": "System Seed",
                "last_name": "Agent",
            },
        )

        vessels = ["Oceanic Voyager", "Pacific Titan", "Atlantic Star", "Cerulean Carrier"]
        airlines = ["Delta Cargo", "Lufthansa Cargo", "Emirates SkyCargo", "Qatar Airways"]
        airports = ["DXB", "LAX", "LHR", "JFK", "FRA", "SIN"]
        drivers = ["John Doe", "Alex Smith", "Carlos Santan", "Marcus Vance"]
        cities = ["New York", "London", "Dubai", "Singapore", "Tokyo", "Frankfurt"]

        total_records = 1000
        batch_size = 200

        self.stdout.write(f"Generating {total_records} data points across polymorphic layouts...")

        try:
            with transaction.atomic():
                for chunk_idx in range(0, total_records, batch_size):
                    current_chunk_size = min(batch_size, total_records - chunk_idx)
                    base_jobs_to_create = []

                    for _ in range(current_chunk_size):
                        job_type = random.choice(list(JobType))
                        status = random.choice(list(JobStatus))
                        job_id = JobNumberGenerator.generate_unique_number(job_type, Job)

                        base_job = Job(
                            job_id=job_id,
                            job_type=job_type,
                            status=status,
                            created_by=system_user,
                            assigned_to=system_user if random.random() > 0.3 else None,
                        )
                        base_job.client_id = random.randint(1, 50)
                        base_jobs_to_create.append(base_job)

                    created_base_jobs = Job.objects.bulk_create(base_jobs_to_create)

                    sea_batch, air_batch, trn_batch, pak_batch, car_batch, ltr_batch = [], [], [], [], [], []
                    items_batch, locations_batch = [], []

                    for job in created_base_jobs:
                        if job.job_type == JobType.SEA_CLEARING:
                            sea_batch.append(SeaClearingJob(
                                job=job,
                                bl_number=f"BL-{random.randint(100000, 999999)}",
                                shipping_line=random.choice(vessels),
                                container_number=f"CTNR-{random.randint(1000000, 9999999)}",
                                weight=round(random.uniform(100.0, 5000.0), 2),
                                eta=timezone.now() + timezone.timedelta(days=random.randint(1, 10)),
                                ata=timezone.now() + timezone.timedelta(days=random.randint(11, 20)),
                            ))
                        elif job.job_type == JobType.AIR_CLEARING:
                            air_batch.append(AirClearingJob(
                                job=job,
                                awb_number=f"AWB-{random.randint(10000000, 99999999)}",
                                airline=random.choice(airlines),
                                flight_number=f"FL-{random.randint(100, 999)}",
                                chargeable_weight=round(random.uniform(100.0, 5000.0), 2),
                                airport_of_departure=random.choice(airports),
                                airport_of_destination=random.choice(airports),
                                etd=timezone.now() + timezone.timedelta(hours=random.randint(1, 24)),
                                eta=timezone.now() + timezone.timedelta(days=random.randint(1, 5)),
                                ata=timezone.now() + timezone.timedelta(days=random.randint(6, 10)),
                            ))
                        elif job.job_type == JobType.TRANSPORT:
                            trn_batch.append(TransportJob(
                                job=job,
                                vehicle_type=random.choice(["20ft Flatbed", "30-Ton Box Truck", "Luxury Van"]),
                                driver_name=random.choice(drivers),
                                driver_phone=f"+1{random.randint(100000000, 999999999)}",
                                vehicle_registration=f"REG-{random.randint(1000, 9999)}",
                                tonnage=round(random.uniform(1.0, 30.0), 2),
                                pickup_date=timezone.now() + timezone.timedelta(days=random.randint(0, 3)),
                                arrival_date=timezone.now() + timezone.timedelta(days=random.randint(4, 10)),
                                consignment_note_number=f"CN-{random.randint(100000, 999999)}",
                            ))
                        elif job.job_type == JobType.PACKING_MOVING:
                            pak_batch.append(PackingMovingJob(
                                job=job,
                                survey_date=timezone.now() - timezone.timedelta(days=random.randint(1, 5)),
                                packing_start_date=timezone.now() + timezone.timedelta(days=random.randint(1, 3)),
                                moving_date=timezone.now() + timezone.timedelta(days=random.randint(4, 8)),
                                storage_required=random.choice([True, False]),
                                storage_duration_days=random.randint(0, 90),
                                insurance_declared_value=round(random.uniform(1000.0, 50000.0), 2),
                                packing_material_notes=random.choice(["Wooden crates", "Bubble wrap and cartons", "Foam padding"]),
                            ))
                        elif job.job_type == JobType.CAR_HIRE:
                            car_batch.append(CarHireJob(
                                job=job,
                                vehicle_class=random.choice(["SUV", "Sedan", "Luxury Coupe"]),
                                specific_vehicle_id=random.randint(1, 100) if random.random() > 0.5 else None,
                                start_date=timezone.now(),
                                end_date=timezone.now() + timezone.timedelta(days=random.randint(1, 14)),
                                chauffeur_driven=random.choice([True, False]),
                                chauffeur_name=random.choice(["James Carter", "Mina Patel", "Daniel Cruz"]) if random.random() > 0.3 else "",
                                fuel_arrangement=random.choice(["Dry Rate", "Wet Rate"]),
                            ))
                        elif job.job_type == JobType.LETTER_DELIVERY:
                            ltr_batch.append(LetterDeliveryJob(
                                job=job,
                                recipient_name=f"Recipient {random.randint(1, 5000)}",
                                recipient_contact=f"+1{random.randint(100000000, 999999999)}",
                                tracking_number=f"TRK-{job.job_id}",
                                delivery_urgency=random.choice(["STANDARD", "EXPRESS", "OVERNIGHT"]),
                                requires_signature=random.choice([True, False]),
                                received_by=random.choice(["Alex", "Morgan", "Chris", ""]) if random.random() > 0.5 else "",
                                signature_timestamp=timezone.now() if random.random() > 0.5 else None,
                            ))

                        for _ in range(random.randint(1, 3)):
                            items_batch.append(Item(
                                job=job,
                                name=f"Product Metric Assignment {random.randint(1, 100)}",
                                sku=f"SKU-{random.randint(10000, 99999)}",
                                quantity=random.randint(1, 50),
                                unit_of_measure="PCS",
                                weight=round(random.uniform(0.5, 25.0), 2),
                                volume=round(random.uniform(0.01, 2.5), 4),
                                description="Seeded operational cargo line",
                            ))

                        locations_batch.append(DeliveryLocation(
                            job=job,
                            location_type=LocationType.PICKUP,
                            sequence_order=1,
                            address_line_1=f"{random.randint(10, 999)} Industrial Way",
                            city=random.choice(cities),
                            country="US",
                        ))
                        locations_batch.append(DeliveryLocation(
                            job=job,
                            location_type=LocationType.DELIVERY,
                            sequence_order=2,
                            address_line_1=f"{random.randint(10, 999)} Commerce Blvd",
                            city=random.choice(cities),
                            country="US",
                        ))

                    if sea_batch:
                        SeaClearingJob.objects.bulk_create(sea_batch)
                    if air_batch:
                        AirClearingJob.objects.bulk_create(air_batch)
                    if trn_batch:
                        TransportJob.objects.bulk_create(trn_batch)
                    if pak_batch:
                        PackingMovingJob.objects.bulk_create(pak_batch)
                    if car_batch:
                        CarHireJob.objects.bulk_create(car_batch)
                    if ltr_batch:
                        LetterDeliveryJob.objects.bulk_create(ltr_batch)

                    Item.objects.bulk_create(items_batch)
                    DeliveryLocation.objects.bulk_create(locations_batch)

                    self.stdout.write(
                        f"Processed batch record offset pipeline index: {chunk_idx + current_chunk_size} / {total_records}"
                    )

            self.stdout.write(
                self.style.SUCCESS(f"Successfully loaded {total_records} operational data points into the DB!")
            )
        except Exception as e:
            self.stdout.write(self.style.ERROR(f"Pipeline transaction runtime error: {str(e)}"))