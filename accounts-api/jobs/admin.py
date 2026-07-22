# from django.contrib import admin
# from django.utils.translation import gettext_lazy as _
# from jobs.models.job import Job
# from jobs.models.sea import SeaClearingJob
# from jobs.models.air import AirClearingJob
# from jobs.models.transport import TransportJob
# from jobs.models.packing import PackingMovingJob
# from jobs.models.car_hire import CarHireJob
# from jobs.models.letter import LetterDeliveryJob
# from jobs.models.note import Note
# from jobs.models.document import Document
# from jobs.models.media import Media
# from jobs.models.item import Item
# from jobs.models.delivery_location import DeliveryLocation
# from jobs.models.update_log import UpdateLog
# from jobs.models.reminder import Reminder

# # --- Stacked Inlines for Job-Specific Polymorphic Subtypes ---

# class SeaClearingJobInline(admin.StackedInline):
#     model = SeaClearingJob
#     extra = 0
#     can_delete = False

# class AirClearingJobInline(admin.StackedInline):
#     model = AirClearingJob
#     extra = 0
#     can_delete = False

# class TransportJobInline(admin.StackedInline):
#     model = TransportJob
#     extra = 0
#     can_delete = False

# class PackingMovingJobInline(admin.StackedInline):
#     model = PackingMovingJob
#     extra = 0
#     can_delete = False

# class CarHireJobInline(admin.StackedInline):
#     model = CarHireJob
#     extra = 0
#     can_delete = False

# class LetterDeliveryJobInline(admin.StackedInline):
#     model = LetterDeliveryJob
#     extra = 0
#     can_delete = False

# # --- Tabular Inlines for Child Components ---

# class ItemInline(admin.TabularInline):
#     model = Item
#     extra = 1

# class DeliveryLocationInline(admin.TabularInline):
#     model = DeliveryLocation
#     extra = 1

# class NoteInline(admin.TabularInline):
#     model = Note
#     extra = 0
#     readonly_fields = ['author', 'created_at']

# class DocumentInline(admin.TabularInline):
#     model = Document
#     extra = 0
#     readonly_fields = ['uploaded_by', 'file_size', 'created_at']

# class MediaInline(admin.TabularInline):
#     model = Media
#     extra = 0
#     readonly_fields = ['uploaded_by', 'file_size', 'created_at']

# class UpdateLogInline(admin.TabularInline):
#     model = UpdateLog
#     extra = 0
#     readonly_fields = ['action', 'field_name', 'old_value', 'new_value', 'triggered_by', 'timestamp']
#     can_delete = False

# class ReminderInline(admin.TabularInline):
#     model = Reminder
#     extra = 0
#     readonly_fields = ['created_by', 'created_at']

# # --- Main Job Aggregate Root ModelAdmin ---

# @admin.register(Job)
# class JobAdmin(admin.ModelAdmin):
#     list_display = ['job_id', 'job_type', 'status', 'assigned_to', 'created_at']
#     list_filter = ['job_type', 'status', 'created_at']
#     search_fields = ['job_id', 'assigned_to__username', 'items__name']
#     readonly_fields = ['job_id', 'created_by', 'created_at', 'updated_at']
    
#     fieldsets = [
#         (_('Identity Details'), {
#             'fields': ['job_id', 'job_type']
#         }),
#         (_('State & Routing Assignment'), {
#             'fields': ['status', 'assigned_to', 'created_by']
#         }),
#         (_('System Metadata'), {
#             'fields': ['created_at', 'updated_at'],
#             'classes': ['collapse']
#         }),
#     ]
    
#     inlines = [
#         ItemInline,
#         DeliveryLocationInline,
#         NoteInline,
#         DocumentInline,
#         MediaInline,
#         ReminderInline,
#         UpdateLogInline
#     ]

#     def get_inline_instances(self, request, obj=None):
#         """
#         Dynamically attaches the specific operational subtype form inline 
#         depending on what type of job is actively selected.
#         """
#         inline_instances = super().get_inline_instances(request, obj)
        
#         if obj:
#             if obj.job_type == 'SEA_CLEARING':
#                 inline_instances.append(SeaClearingJobInline(self.model, self.admin_site))
#             elif obj.job_type == 'AIR_CLEARING':
#                 inline_instances.append(AirClearingJobInline(self.model, self.admin_site))
#             elif obj.job_type == 'TRANSPORT':
#                 inline_instances.append(TransportJobInline(self.model, self.admin_site))
#             elif obj.job_type == 'PACKING_MOVING':
#                 inline_instances.append(PackingMovingJobInline(self.model, self.admin_site))
#             elif obj.job_type == 'CAR_HIRE':
#                 inline_instances.append(CarHireJobInline(self.model, self.admin_site))
#             elif obj.job_type == 'LETTER_DELIVERY':
#                 inline_instances.append(LetterDeliveryJobInline(self.model, self.admin_site))
                
#         return inline_instances

#     def save_model(self, request, obj, form, change):
#         if not change:
#             obj.created_by = request.user
#         super().save_model(request, obj, form, change)