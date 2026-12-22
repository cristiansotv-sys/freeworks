from django.urls import include, path
from rest_framework.routers import DefaultRouter
from proyectos.views import ComentarioViewSet, EntregableViewSet, ProyectoViewSet

router = DefaultRouter()
router.register("proyectos", ProyectoViewSet)
router.register("entregables", EntregableViewSet)
router.register("comentarios", ComentarioViewSet)
urlpatterns = [path("api/", include(router.urls))]
