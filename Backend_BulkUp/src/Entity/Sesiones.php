<?php

namespace App\Entity;

use ApiPlatform\Metadata\ApiResource; //conectar con api
use App\Repository\SesionesRepository;
use Doctrine\Common\Collections\ArrayCollection;
use Doctrine\Common\Collections\Collection;
use ApiPlatform\Metadata\ApiFilter;
use ApiPlatform\Doctrine\Orm\Filter\SearchFilter;
use ApiPlatform\Doctrine\Orm\Filter\OrderFilter;
use Doctrine\ORM\Mapping as ORM;

#[ORM\Entity(repositoryClass: SesionesRepository::class)]
#[ApiResource]
#[ApiFilter(SearchFilter::class, properties: ['idUsuario' => 'exact', 'idRutina' => 'exact'])]
#[ApiFilter(OrderFilter::class, properties: ['fecha' => 'DESC'])]
class Sesiones
{
    #[ORM\Id]
    #[ORM\GeneratedValue]
    #[ORM\Column]
    private ?int $id = null;

    #[ORM\Column]
    private ?\DateTime $fecha = null;

    #[ORM\Column]
    private ?float $pesoCorporalMomento = null;

    #[ORM\ManyToOne(targetEntity: Usuarios::class, inversedBy: 'sesiones')]
    #[ORM\JoinColumn(onDelete: 'CASCADE')]
    private ?Usuarios $idUsuario = null;

    #[ORM\ManyToOne(targetEntity: Rutinas::class, inversedBy: 'sesiones')]
    #[ORM\JoinColumn(onDelete: 'CASCADE')]
    private ?Rutinas $idRutina = null;
    #[ORM\Column(nullable: true)]
    private ?int $tiempo = null;

    /**
     * @var Collection<int, ResultadosEjercicio>
     */
    #[ORM\OneToMany(targetEntity: ResultadosEjercicio::class, mappedBy: 'idSesion', cascade: ['remove'], orphanRemoval: true)]
    private Collection $resultadosEjercicios;

    public function __construct()
    {
        $this->resultadosEjercicios = new ArrayCollection();
    }

    public function getId(): ?int
    {
        return $this->id;
    }

    public function getFecha(): ?\DateTime
    {
        return $this->fecha;
    }

    public function setFecha(\DateTime $fecha): static
    {
        $this->fecha = $fecha;

        return $this;
    }

    public function getPesoCorporalMomento(): ?float
    {
        return $this->pesoCorporalMomento;
    }

    public function setPesoCorporalMomento(float $pesoCorporalMomento): static
    {
        $this->pesoCorporalMomento = $pesoCorporalMomento;

        return $this;
    }

    public function getIdUsuario(): ?Usuarios
    {
        return $this->idUsuario;
    }

    public function setIdUsuario(?Usuarios $idUsuario): static
    {
        $this->idUsuario = $idUsuario;

        return $this;
    }

    public function getIdRutina(): ?Rutinas
    {
        return $this->idRutina;
    }

    public function setIdRutina(?Rutinas $idRutina): static
    {
        $this->idRutina = $idRutina;

        return $this;
    }

    public function getTiempo(): ?int
    {
        return $this->tiempo;
    }

    public function setTiempo(?int $tiempo): static
    {
        $this->tiempo = $tiempo;

        return $this;
    }

    /**
     * @return Collection<int, ResultadosEjercicio>
     */
    public function getResultadosEjercicios(): Collection
    {
        return $this->resultadosEjercicios;
    }

    public function addResultadosEjercicio(ResultadosEjercicio $resultadosEjercicio): static
    {
        if (!$this->resultadosEjercicios->contains($resultadosEjercicio)) {
            $this->resultadosEjercicios->add($resultadosEjercicio);
            $resultadosEjercicio->setIdSesion($this);
        }

        return $this;
    }

    public function removeResultadosEjercicio(ResultadosEjercicio $resultadosEjercicio): static
    {
        if ($this->resultadosEjercicios->removeElement($resultadosEjercicio)) {
            if ($resultadosEjercicio->getIdSesion() === $this) {
                $resultadosEjercicio->setIdSesion(null);
            }
        }

        return $this;
    }
}
