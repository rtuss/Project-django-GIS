from django.shortcuts import render, get_object_or_404
from .models import Post
from django.http import HttpResponse

# Create your views here.
def post_list(request):
    posts = Post.objects.all().order_by('-date')
    return render(request, 'posts/posts_list.html', {'posts': posts})

def post_page(request, slug):
    return HttpResponse(slug)
def post_page(request, slug):
    # Lấy bài viết theo slug, nếu không có thì trả về lỗi 404.
    post = get_object_or_404(Post, slug=slug)
    return render(request, 'posts/posts_detail.html', {'post': post})
def index(request):
    return render(request, 'index.html')  # Render file index.html từ thư mục templates