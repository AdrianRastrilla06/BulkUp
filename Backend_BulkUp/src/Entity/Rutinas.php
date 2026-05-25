<?php

namespace App\Entity;

use ApiPlatform\Metadata\ApiResource;
use ApiPlatform\Metadata\ApiFilter;
use ApiPlatform\Doctrine\Orm\Filter\SearchFilter;
use App\Repository\RutinasRepository;
use Doctrine\Common\Collections\ArrayCollection;
use Doctrine\Common\Collections\Collection;
use Doctrine\DBAL\Types\Types;
use Doctrine\ORM\Mapping as ORM;
use Symfony\Component\Serializer\Annotation\Groups;

#[ORM\Entity(repositoryClass: RutinasRepository::class)]
#[ApiResource(
    normalizationContext: ['groups' => ['rutina:read']],
    denormalizationContext: ['groups' => ['rutina:write']]
)]
#[ApiFilter(SearchFilter::class, properties: ['idCreador' => 'exact'])]
class Rutinas
{
    #[ORM\Id]
    #[ORM\GeneratedValue]
    #[ORM\Column]
    #[Groups(['rutina:read'])]
    private ?int $id = null;

    #[ORM\Column(length: 100)]
    #[Groups(['rutina:read', 'rutina:write'])]
    private ?string $titulo = null;

    #[ORM\Column(type: Types::TEXT, nullable: true)]
    #[Groups(['rutina:read', 'rutina:write'])]
    private ?string $descripcion = null;

    #[ORM\Column]
    #[Groups(['rutina:read', 'rutina:write'])]
    private ?int $esPublico = null;

    #[ORM\ManyToOne(inversedBy: 'rutinas')]
    #[ORM\JoinColumn(nullable: false, onDelete: 'CASCADE')]
    #[Groups(['rutina:read', 'rutina:write'])]
    private ?Usuarios $idCreador = null;

    #[ORM\OneToMany(targetEntity: Sesiones::class, mappedBy: 'idRutina', cascade: ['remove'], orphanRemoval: true)]
    private Collection $sesiones;

    #[ORM\OneToMany(targetEntity: RutinaEjercicios::class, mappedBy: 'idRutina', cascade: ['remove'], orphanRemoval: true)]
    #[Groups(['rutina:read'])]
    private Collection $rutinaEjercicios;

    public function __construct()
    {
        $this->sesiones = new ArrayCollection();
        $this->rutinaEjercicios = new ArrayCollection();
    }

    // ... (El resto de tus Getters y Setters se mantienen exactamente igual, no los borres)

    public function getId(): ?int
    {
        return $this->id;
    }
    public function getTitulo(): ?string
    {
        return $this->titulo;
    }
    public function setTitulo(string $titulo): static
    {
        $this->titulo = $titulo;
        return $this;
    }
    public function getDescripcion(): ?string
    {
        return $this->descripcion;
    }
    public function setDescripcion(?string $descripcion): static
    {
        $this->descripcion = $descripcion;
        return $this;
    }
    public function getEsPublico(): ?int
    {
        return $this->esPublico;
    }
    public function setEsPublico(int $esPublico): static
    {
        $this->esPublico = $esPublico;
        return $this;
    }
    public function getIdCreador(): ?Usuarios
    {
        return $this->idCreador;
    }
    public function setIdCreador(?Usuarios $idCreador): static
    {
        $this->idCreador = $idCreador;
        return $this;
    }
    public function getSesiones(): Collection
    {
        return $this->sesiones;
    }
    public function addSesione(Sesiones $sesione): static
    {
        if (!$this->sesiones->contains($sesione)) {
            $this->sesiones->add($sesione);
            $sesione->setIdRutina($this);
        }
        return $this;
    }
    public function removeSesione(Sesiones $sesione): static
    {
        if ($this->sesiones->removeElement($sesione)) {
            if ($sesione->getIdRutina() === $this) {
                $sesione->setIdRutina(null);
            }
        }
        return $this;
    }
    public function getRutinaEjercicios(): Collection
    {
        return $this->rutinaEjercicios;
    }
    public function addRutinaEjercicio(RutinaEjercicios $rutinaEjercicio): static
    {
        if (!$this->rutinaEjercicios->contains($rutinaEjercicio)) {
            $this->rutinaEjercicios->add($rutinaEjercicio);
            $rutinaEjercicio->setIdRutina($this);
        }
        return $this;
    }
    public function removeRutinaEjercicio(RutinaEjercicios $rutinaEjercicio): static
    {
        if ($this->rutinaEjercicios->removeElement($rutinaEjercicio)) {
            if ($rutinaEjercicio->getIdRutina() === $this) {
                $rutinaEjercicio->setIdRutina(null);
            }
        }
        return $this;
    }
}
