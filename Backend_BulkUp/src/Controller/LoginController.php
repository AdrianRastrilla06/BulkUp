<?php

namespace App\Controller;

use App\Repository\UsuariosRepository;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\Routing\Attribute\Route;
use Symfony\Component\PasswordHasher\Hasher\UserPasswordHasherInterface;

/**
 * Controlador personalizado para gestionar el inicio de sesión.
 */
class LoginController extends AbstractController
{
    /**
     * Recibe las credenciales, verifica el hash y devuelve los datos del usuario.
     *
     * @param Request $request
     * @param UsuariosRepository $usuariosRepository
     * @param UserPasswordHasherInterface $passwordHasher
     * @return JsonResponse
     */
    #[Route('/api/login_simple', name: 'api_login_simple', methods: ['POST'])]
    public function login(
        Request $request,
        UsuariosRepository $usuariosRepository,
        UserPasswordHasherInterface $passwordHasher
    ): JsonResponse {
        $data = json_decode($request->getContent(), true);
        $email = $data['email'] ?? null;
        $password = $data['password'] ?? null;

        if (!$email || !$password) {
            return new JsonResponse(['error' => 'Email y contraseña son obligatorios'], 400);
        }

        $usuario = $usuariosRepository->findOneBy(['email' => $email]);

        if (!$usuario || !$passwordHasher->isPasswordValid($usuario, $password)) {
            return new JsonResponse(['error' => 'Credenciales inválidas'], 401);
        }

        return new JsonResponse([
            'status' => 'ok',
            'usuario' => [
                'id' => $usuario->getId(),
                'iri' => '/api/usuarios/' . $usuario->getId(),
                'nombreUsuario' => $usuario->getNombreUsuario(),
                'email' => $usuario->getEmail(),
                'biografia' => $usuario->getBiografia(),
                'fotoPerfil' => $usuario->getFotoPerfil(),
                'fechaRegistro' => $usuario->getFechaRegistro() ? $usuario->getFechaRegistro()->format('Y-m-d') : null,
                'esAdmin' => (bool) $usuario->getEsAdmin()
            ]
        ], 200);
    }
}