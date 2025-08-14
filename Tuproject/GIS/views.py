from django.shortcuts import render

def simplemap(request):
    return render(request, 'bando-map.html')
