<?php

namespace App\Entity;

use ApiPlatform\Metadata\ApiResource; //conectar con api
use App\Repository\ResultadosEjercicioRepository;
use ApiPlatform\Metadata\ApiFilter;
use ApiPlatform\Doctrine\Orm\Filter\SearchFilter;
use Doctrine\ORM\Mapping as ORM;

#[ORM\Entity(repositoryClass: ResultadosEjercicioRepository::class)]
#[ApiResource]
#[ApiFilter(SearchFilter::class, properties: ['idSesion' => 'exact'])]
class ResultadosEjercicio
{
    #[ORM\Id]
    #[ORM\GeneratedValue]
    #[ORM\Column]
    private ?int $id = null;

    #[ORM\Column]
    private ?int $serieNumero = null;

    #[ORM\Column(length: 100)]
    private ?string $tipoSerie = null;

    #[ORM\Column]
    private ?float $pesoLogrado = null;

    #[ORM\Column]
    private ?int $repsLogrado = null;

    #[ORM\Column]
    private ?int $esfuerzoSerie = null;

    #[ORM\Column]
    private ?int $calidadSerie = null;

    #[ORM\ManyToOne(targetEntity: Sesiones::class, inversedBy: 'resultadosEjercicios')]
    #[ORM\JoinColumn(nullable: false, onDelete: 'CASCADE')]
    private ?Sesiones $idSesion = null;

    #[ORM\ManyToOne(inversedBy: 'resultadosEjercicios')]
    #[ORM\JoinColumn(nullable: false, onDelete: 'CASCADE')]
    private ?Ejercicios $idEjercicio = null;

    public function getId(): ?int
    {
        return $this->id;
    }

    public function getSerieNumero(): ?int
    {
        return $this->serieNumero;
    }

    public function setSerieNumero(int $serieNumero): static
    {
        $this->serieNumero = $serieNumero;

        return $this;
    }

    public function getTipoSerie(): ?string
    {
        return $this->tipoSerie;
    }

    public function setTipoSerie(string $tipoSerie): static
    {
        $this->tipoSerie = $tipoSerie;

        return $this;
    }

    public function getPesoLogrado(): ?float
    {
        return $this->pesoLogrado;
    }

    public function setPesoLogrado(float $pesoLogrado): static
    {
        $this->pesoLogrado = $pesoLogrado;

        return $this;
    }

    public function getRepsLogrado(): ?int
    {
        return $this->repsLogrado;
    }

    public function setRepsLogrado(int $repsLogrado): static
    {
        $this->repsLogrado = $repsLogrado;

        return $this;
    }

    public function getEsfuerzoSerie(): ?int
    {
        return $this->esfuerzoSerie;
    }

    public function setEsfuerzoSerie(int $esfuerzoSerie): static
    {
        $this->esfuerzoSerie = $esfuerzoSerie;

        return $this;
    }

    public function getCalidadSerie(): ?int
    {
        return $this->calidadSerie;
    }

    public function setCalidadSerie(int $calidadSerie): static
    {
        $this->calidadSerie = $calidadSerie;

        return $this;
    }

    public function getIdSesion(): ?Sesiones
    {
        return $this->idSesion;
    }

    public function setIdSesion(?Sesiones $idSesion): static
    {
        $this->idSesion = $idSesion;

        return $this;
    }

    public function getIdEjercicio(): ?Ejercicios
    {
        return $this->idEjercicio;
    }

    public function setIdEjercicio(?Ejercicios $idEjercicio): static
    {
        $this->idEjercicio = $idEjercicio;

        return $this;
    }
}
