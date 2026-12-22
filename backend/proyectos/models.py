from django.core.exceptions import ValidationError
from django.core.validators import MaxValueValidator, MinLengthValidator
from django.db import models
from django.utils import timezone


class Cliente(models.Model):
    nombre = models.CharField(max_length=100, unique=True)


class Proyecto(models.Model):
    class Estado(models.TextChoices):
        PENDIENTE = "PENDIENTE"
        EN_PROGRESO = "EN_PROGRESO"
        FINALIZADO = "FINALIZADO"

    class Prioridad(models.TextChoices):
        ALTA = "ALTA"
        MEDIA = "MEDIA"
        BAJA = "BAJA"

    cliente = models.ForeignKey(Cliente, on_delete=models.PROTECT, related_name="proyectos")
    nombre = models.CharField(max_length=120, validators=[MinLengthValidator(3)])
    descripcion = models.TextField(validators=[MinLengthValidator(10)])
    estado = models.CharField(max_length=12, choices=Estado.choices, default=Estado.PENDIENTE)
    prioridad = models.CharField(max_length=5, choices=Prioridad.choices, default=Prioridad.MEDIA)
    fecha_inicio = models.DateField()
    fecha_entrega = models.DateField()
    avance_manual = models.PositiveSmallIntegerField(null=True, blank=True, validators=[MaxValueValidator(100)])

    def clean(self):
        if self.fecha_inicio and self.fecha_entrega and self.fecha_entrega < self.fecha_inicio:
            raise ValidationError({"fecha_entrega": "La entrega no puede ser anterior al inicio."})

    @property
    def progreso(self):
        """% de entregables entregados, salvo que exista un avance manual."""
        if self.estado == self.Estado.FINALIZADO:
            return 100
        if self.avance_manual is not None:
            return self.avance_manual
        items = list(self.entregables.all())
        return round(100 * sum(e.entregado for e in items) / len(items)) if items else 0

    @property
    def dias_restantes(self):
        return (self.fecha_entrega - timezone.localdate()).days

    @property
    def estado_visual(self):
        if self.estado != self.Estado.FINALIZADO and self.dias_restantes < 0:
            return "ATRASADO"
        return self.estado


class Entregable(models.Model):
    proyecto = models.ForeignKey(Proyecto, on_delete=models.CASCADE, related_name="entregables")
    titulo = models.CharField(max_length=120, validators=[MinLengthValidator(3)])
    descripcion = models.TextField(validators=[MinLengthValidator(5)])
    fecha = models.DateField()
    archivo = models.CharField(max_length=120, blank=True)  # archivo simulado: solo el nombre
    entregado = models.BooleanField(default=False)

    class Meta:
        ordering = ["fecha"]

    @property
    def atrasado(self):
        return not self.entregado and self.fecha < timezone.localdate()


class Comentario(models.Model):
    proyecto = models.ForeignKey(Proyecto, on_delete=models.CASCADE, related_name="comentarios")
    autor = models.CharField(max_length=80)
    texto = models.TextField(validators=[MinLengthValidator(3)])
    creado = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-creado"]
