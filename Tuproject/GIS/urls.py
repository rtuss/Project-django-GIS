from django.urls import path
from . import views

app_name ='GIS'

urlpatterns = [
    path('', views.simplemap),
    path('bando/', views.simplemap, name="bando")
]
