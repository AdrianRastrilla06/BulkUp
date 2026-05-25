<?php

namespace App\Controller;

use App\Repository\UsuariosRepository;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\Routing\Annotation\Route;
use Symfony\Component\PasswordHasher\Hasher\UserPasswordHasherInterface;

/**
 * @description Controlador personalizado para gestionar el inicio de sesión lógico sin JWT.
 */
class LoginController extends AbstractController
{
    /**
     * @description Recibe las credenciales, verifica el hash y devuelve los datos del usuario.
     * @param Request $request La petición HTTP enviada desde Angular.
     * @param UsuariosRepository $usuariosRepository Repositorio para buscar al usuario por email.
     * @param UserPasswordHasherInterface $passwordHasher Servicio para comparar contraseñas encriptadas.
     * @return JsonResponse Resultado de la validación.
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

        if (!$usuario) {
            return new JsonResponse(['error' => 'DEBUG: Usuario no encontrado con ese email'], 401);
        }

        if (!$passwordHasher->isPasswordValid($usuario, $password)) {
            return new JsonResponse(['error' => 'DEBUG: La contraseña no coincide con el hash'], 401);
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
                'esAdmin' => $usuario->getEsAdmin() === 1 // Convertimos a booleano para Angular
            ]
        ], 200);
    }
}
