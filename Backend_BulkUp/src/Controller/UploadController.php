<?php

namespace App\Controller;

use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\Routing\Annotation\Route;
use Symfony\Component\String\Slugger\SluggerInterface;

/**
 * @description Controlador para gestionar la subida de imágenes al servidor.
 * Los archivos se guardan en /public/uploads/ y se devuelve la URL pública.
 */
class UploadController extends AbstractController
{
    #[Route('/api/upload', name: 'api_upload', methods: ['POST'])]
    public function upload(
        Request $request,
        SluggerInterface $slugger
    ): JsonResponse {
        $file = $request->files->get('file');

        if (!$file) {
            return new JsonResponse(['error' => 'No se recibió ningún archivo'], 400);
        }

        $allowedMimes = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
        if (!in_array($file->getMimeType(), $allowedMimes)) {
            return new JsonResponse(['error' => 'Tipo de archivo no permitido. Solo se admiten imágenes.'], 415);
        }

        if ($file->getSize() > 5 * 1024 * 1024) {
            return new JsonResponse(['error' => 'El archivo supera el tamaño máximo de 5 MB'], 413);
        }

        $originalName = pathinfo($file->getClientOriginalName(), PATHINFO_FILENAME);
        $safeFilename = $slugger->slug($originalName);
        $extension = $file->guessExtension() ?? 'jpg';
        $newFilename = $safeFilename . '-' . uniqid() . '.' . $extension;

        $uploadDir = $this->getParameter('kernel.project_dir') . '/public/uploads';

        if (!is_dir($uploadDir)) {
            mkdir($uploadDir, 0755, true);
        }

        $file->move($uploadDir, $newFilename);

        return new JsonResponse([
            'url' => '/uploads/' . $newFilename
        ], 201);
    }
}