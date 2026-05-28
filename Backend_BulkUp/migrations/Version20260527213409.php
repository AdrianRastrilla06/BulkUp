<?php

declare(strict_types=1);

namespace DoctrineMigrations;

use Doctrine\DBAL\Schema\Schema;
use Doctrine\Migrations\AbstractMigration;

/**
 * Auto-generated Migration: Please modify to your needs!
 */
final class Version20260527213409 extends AbstractMigration
{
    public function getDescription(): string
    {
        return '';
    }

    public function up(Schema $schema): void
    {
        // this up() migration is auto-generated, please modify it to your needs
        $this->addSql('ALTER TABLE resultados_ejercicio DROP FOREIGN KEY `FK_274D346913487F0F`');
        $this->addSql('ALTER TABLE resultados_ejercicio ADD CONSTRAINT FK_274D346913487F0F FOREIGN KEY (id_ejercicio_id) REFERENCES ejercicios (id) ON DELETE CASCADE');
        $this->addSql('ALTER TABLE rutina_ejercicios DROP FOREIGN KEY `FK_9C96ED7C13487F0F`');
        $this->addSql('ALTER TABLE rutina_ejercicios ADD CONSTRAINT FK_9C96ED7C13487F0F FOREIGN KEY (id_ejercicio_id) REFERENCES ejercicios (id) ON DELETE CASCADE');
    }

    public function down(Schema $schema): void
    {
        // this down() migration is auto-generated, please modify it to your needs
        $this->addSql('ALTER TABLE resultados_ejercicio DROP FOREIGN KEY FK_274D346913487F0F');
        $this->addSql('ALTER TABLE resultados_ejercicio ADD CONSTRAINT `FK_274D346913487F0F` FOREIGN KEY (id_ejercicio_id) REFERENCES ejercicios (id)');
        $this->addSql('ALTER TABLE rutina_ejercicios DROP FOREIGN KEY FK_9C96ED7C13487F0F');
        $this->addSql('ALTER TABLE rutina_ejercicios ADD CONSTRAINT `FK_9C96ED7C13487F0F` FOREIGN KEY (id_ejercicio_id) REFERENCES ejercicios (id)');
    }
}
