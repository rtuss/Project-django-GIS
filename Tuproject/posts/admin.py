from django.contrib import admin
from .models import Post
from employees.models import Employee, Project, EmployeeProject


# Register your models here.
admin.site.register(Post)
admin.site.register(Employee)
admin.site.register(Project)
admin.site.register(EmployeeProject)
