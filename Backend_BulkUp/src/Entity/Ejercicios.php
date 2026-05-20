<?php

namespace App\Entity;

use ApiPlatform\Metadata\ApiResource;//conectar con api
//Habilitacion explicita de los metodos del CRUD
use ApiPlatform\Metadata\Get;
use ApiPlatform\Metadata\GetCollection;
use ApiPlatform\Metadata\Post;
use ApiPlatform\Metadata\Put;
use ApiPlatform\Metadata\Patch;
use ApiPlatform\Metadata\Delete;
use App\Repository\EjerciciosRepository;
use Doctrine\Common\Collections\ArrayCollection;
use Doctrine\Common\Collections\Collection;
use Doctrine\DBAL\Types\Types;
use Doctrine\ORM\Mapping as ORM;
use Symfony\Component\Serializer\Annotation\Groups;


#[ORM\Entity(repositoryClass: EjerciciosRepository::class)]
#[ApiResource(
    operations: [
        new Get(),
        new GetCollection(),
        new Post(),
        new Put(),
        new Patch(),
        new Delete()
    ]
)]
class Ejercicios
{
    #[ORM\Id]
    #[ORM\GeneratedValue]
    #[ORM\Column]
    #[Groups(['rutina:read'])]
    private ?int $id = null;

    #[ORM\Column(length: 200)]
    #[Groups(['rutina:read'])]
    private ?string $nombre = null;

    #[ORM\Column(type: Types::TEXT)]
    private ?string $descripcion = null;

    #[ORM\Column(length: 255, nullable: true)]
    private ?string $urlVideo = null;

    #[ORM\Column(length: 100)]
    private ?string $musculoPrincipal = null;

    #[ORM\Column(length: 50)]
    private ?string $equipamiento = null;

    #[ORM\Column(length: 255)]
    private ?string $foto = null;

    /**
     * @var Collection<int, ResultadosEjercicio>
     */
    #[ORM\OneToMany(targetEntity: ResultadosEjercicio::class, mappedBy: 'idEjercicio')]
    private Collection $resultadosEjercicios;

    /**
     * @var Collection<int, RutinaEjercicios>
     */
    #[ORM\OneToMany(targetEntity: RutinaEjercicios::class, mappedBy: 'idEjercicio')]
    private Collection $rutinaEjercicios;

    public function __construct()
    {
        $this->resultadosEjercicios = new ArrayCollection();
        $this->rutinaEjercicios = new ArrayCollection();
    }

    public function getId(): ?int
    {
        return $this->id;
    }

    public function getNombre(): ?string
    {
        return $this->nombre;
    }

    public function setNombre(string $nombre): static
    {
        $this->nombre = $nombre;

        return $this;
    }

    public function getDescripcion(): ?string
    {
        return $this->descripcion;
    }

    public function setDescripcion(string $descripcion): static
    {
        $this->descripcion = $descripcion;

        return $this;
    }

    public function getUrlVideo(): ?string
    {
        return $this->urlVideo;
    }

    public function setUrlVideo(?string $urlVideo): static
    {
        $this->urlVideo = $urlVideo;

        return $this;
    }

    public function getMusculoPrincipal(): ?string
    {
        return $this->musculoPrincipal;
    }

    public function setMusculoPrincipal(string $musculoPrincipal): static
    {
        $this->musculoPrincipal = $musculoPrincipal;

        return $this;
    }

    public function getEquipamiento(): ?string
    {
        return $this->equipamiento;
    }

    public function setEquipamiento(string $equipamiento): static
    {
        $this->equipamiento = $equipamiento;

        return $this;
    }

    public function getFoto(): ?string
    {
        return $this->foto;
    }

    public function setFoto(string $foto): static
    {
        $this->foto = $foto;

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
            $resultadosEjercicio->setIdEjercicio($this);
        }

        return $this;
    }

    public function removeResultadosEjercicio(ResultadosEjercicio $resultadosEjercicio): static
    {
        if ($this->resultadosEjercicios->removeElement($resultadosEjercicio)) {
            // set the owning side to null (unless already changed)
            if ($resultadosEjercicio->getIdEjercicio() === $this) {
                $resultadosEjercicio->setIdEjercicio(null);
            }
        }

        return $this;
    }

    /**
     * @return Collection<int, RutinaEjercicios>
     */
    public function getRutinaEjercicios(): Collection
    {
        return $this->rutinaEjercicios;
    }

    public function addRutinaEjercicio(RutinaEjercicios $rutinaEjercicio): static
    {
        if (!$this->rutinaEjercicios->contains($rutinaEjercicio)) {
            $this->rutinaEjercicios->add($rutinaEjercicio);
            $rutinaEjercicio->setIdEjercicio($this);
        }

        return $this;
    }

    public function removeRutinaEjercicio(RutinaEjercicios $rutinaEjercicio): static
    {
        if ($this->rutinaEjercicios->removeElement($rutinaEjercicio)) {
            // set the owning side to null (unless already changed)
            if ($rutinaEjercicio->getIdEjercicio() === $this) {
                $rutinaEjercicio->setIdEjercicio(null);
            }
        }

        return $this;
    }
}
