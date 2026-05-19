<?php

declare(strict_types=1);

namespace DoctrineMigrations;

use Doctrine\DBAL\Schema\Schema;
use Doctrine\Migrations\AbstractMigration;

/**
 * Auto-generated Migration: Please modify to your needs!
 */
final class Version20260410082011 extends AbstractMigration
{
    public function getDescription(): string
    {
        return '';
    }

    public function up(Schema $schema): void
    {
        // this up() migration is auto-generated, please modify it to your needs
        $this->addSql('CREATE TABLE ejercicios (id INT AUTO_INCREMENT NOT NULL, nombre VARCHAR(200) NOT NULL, descripcion LONGTEXT NOT NULL, url_video VARCHAR(255) DEFAULT NULL, musculo_principal VARCHAR(100) NOT NULL, equipamiento VARCHAR(50) NOT NULL, foto VARCHAR(255) NOT NULL, PRIMARY KEY (id)) DEFAULT CHARACTER SET utf8mb4');
        $this->addSql('CREATE TABLE resultados_ejercicio (id INT AUTO_INCREMENT NOT NULL, serie_numero INT NOT NULL, tipo_serie VARCHAR(100) NOT NULL, peso_logrado DOUBLE PRECISION NOT NULL, reps_logrado INT NOT NULL, esfuerzo_serie INT NOT NULL, calidad_serie INT NOT NULL, id_sesion_id INT NOT NULL, id_ejercicio_id INT NOT NULL, INDEX IDX_274D34699CF911EC (id_sesion_id), INDEX IDX_274D346913487F0F (id_ejercicio_id), PRIMARY KEY (id)) DEFAULT CHARACTER SET utf8mb4');
        $this->addSql('CREATE TABLE rutina_ejercicios (id INT AUTO_INCREMENT NOT NULL, orden INT NOT NULL, series_objetivo INT NOT NULL, reps_objetivo INT NOT NULL, id_rutina_id INT NOT NULL, id_ejercicio_id INT NOT NULL, INDEX IDX_9C96ED7C579D33EC (id_rutina_id), INDEX IDX_9C96ED7C13487F0F (id_ejercicio_id), PRIMARY KEY (id)) DEFAULT CHARACTER SET utf8mb4');
        $this->addSql('CREATE TABLE rutinas (id INT AUTO_INCREMENT NOT NULL, titulo VARCHAR(100) NOT NULL, descripcion LONGTEXT DEFAULT NULL, es_publico INT NOT NULL, id_creador_id INT NOT NULL, INDEX IDX_ABE0C2C77E8CEA (id_creador_id), PRIMARY KEY (id)) DEFAULT CHARACTER SET utf8mb4');
        $this->addSql('CREATE TABLE sesiones (id INT AUTO_INCREMENT NOT NULL, fecha DATETIME NOT NULL, peso_corporal_momento DOUBLE PRECISION NOT NULL, id_usuario_id INT DEFAULT NULL, id_rutina_id INT DEFAULT NULL, INDEX IDX_776DFE107EB2C349 (id_usuario_id), INDEX IDX_776DFE10579D33EC (id_rutina_id), PRIMARY KEY (id)) DEFAULT CHARACTER SET utf8mb4');
        $this->addSql('CREATE TABLE usuarios (id INT AUTO_INCREMENT NOT NULL, nombre_usuario VARCHAR(50) NOT NULL, email VARCHAR(100) NOT NULL, password VARCHAR(255) NOT NULL, fecha_registro DATETIME NOT NULL, biografia LONGTEXT DEFAULT NULL, foto_perfil VARCHAR(255) DEFAULT NULL, es_admin INT NOT NULL, PRIMARY KEY (id)) DEFAULT CHARACTER SET utf8mb4');
        $this->addSql('CREATE TABLE messenger_messages (id BIGINT AUTO_INCREMENT NOT NULL, body LONGTEXT NOT NULL, headers LONGTEXT NOT NULL, queue_name VARCHAR(190) NOT NULL, created_at DATETIME NOT NULL, available_at DATETIME NOT NULL, delivered_at DATETIME DEFAULT NULL, INDEX IDX_75EA56E0FB7336F0E3BD61CE16BA31DBBF396750 (queue_name, available_at, delivered_at, id), PRIMARY KEY (id)) DEFAULT CHARACTER SET utf8mb4');
        $this->addSql('ALTER TABLE resultados_ejercicio ADD CONSTRAINT FK_274D34699CF911EC FOREIGN KEY (id_sesion_id) REFERENCES sesiones (id)');
        $this->addSql('ALTER TABLE resultados_ejercicio ADD CONSTRAINT FK_274D346913487F0F FOREIGN KEY (id_ejercicio_id) REFERENCES ejercicios (id)');
        $this->addSql('ALTER TABLE rutina_ejercicios ADD CONSTRAINT FK_9C96ED7C579D33EC FOREIGN KEY (id_rutina_id) REFERENCES rutinas (id)');
        $this->addSql('ALTER TABLE rutina_ejercicios ADD CONSTRAINT FK_9C96ED7C13487F0F FOREIGN KEY (id_ejercicio_id) REFERENCES ejercicios (id)');
        $this->addSql('ALTER TABLE rutinas ADD CONSTRAINT FK_ABE0C2C77E8CEA FOREIGN KEY (id_creador_id) REFERENCES usuarios (id)');
        $this->addSql('ALTER TABLE sesiones ADD CONSTRAINT FK_776DFE107EB2C349 FOREIGN KEY (id_usuario_id) REFERENCES usuarios (id)');
        $this->addSql('ALTER TABLE sesiones ADD CONSTRAINT FK_776DFE10579D33EC FOREIGN KEY (id_rutina_id) REFERENCES rutinas (id)');
    }

    public function down(Schema $schema): void
    {
        // this down() migration is auto-generated, please modify it to your needs
        $this->addSql('ALTER TABLE resultados_ejercicio DROP FOREIGN KEY FK_274D34699CF911EC');
        $this->addSql('ALTER TABLE resultados_ejercicio DROP FOREIGN KEY FK_274D346913487F0F');
        $this->addSql('ALTER TABLE rutina_ejercicios DROP FOREIGN KEY FK_9C96ED7C579D33EC');
        $this->addSql('ALTER TABLE rutina_ejercicios DROP FOREIGN KEY FK_9C96ED7C13487F0F');
        $this->addSql('ALTER TABLE rutinas DROP FOREIGN KEY FK_ABE0C2C77E8CEA');
        $this->addSql('ALTER TABLE sesiones DROP FOREIGN KEY FK_776DFE107EB2C349');
        $this->addSql('ALTER TABLE sesiones DROP FOREIGN KEY FK_776DFE10579D33EC');
        $this->addSql('DROP TABLE ejercicios');
        $this->addSql('DROP TABLE resultados_ejercicio');
        $this->addSql('DROP TABLE rutina_ejercicios');
        $this->addSql('DROP TABLE rutinas');
        $this->addSql('DROP TABLE sesiones');
        $this->addSql('DROP TABLE usuarios');
        $this->addSql('DROP TABLE messenger_messages');
    }
}
