<?php

declare(strict_types=1);

namespace App\Entity;

use App\Repository\UserRepository;
use Doctrine\ORM\Mapping as ORM;
use Symfony\Bridge\Doctrine\Types\UuidType;
use Symfony\Component\Security\Core\User\PasswordAuthenticatedUserInterface;
use Symfony\Component\Security\Core\User\UserInterface;
use Symfony\Component\Uid\Uuid;

#[ORM\Entity(repositoryClass: UserRepository::class)]
#[ORM\Table(name: 'users')]
class User implements UserInterface, PasswordAuthenticatedUserInterface
{
    #[ORM\Id]
    #[ORM\Column(type: UuidType::NAME)]
    private Uuid $id;

    #[ORM\Column(length: 180, unique: true)]
    private string $username;

    #[ORM\Column]
    private string $password;

    /**
     * The number of the last task the user created. Task numbers come from this counter, so a
     * number is never reused, even after the task is deleted.
     */
    #[ORM\Column]
    private int $lastTaskNumber = 0;

    #[ORM\Column]
    private \DateTimeImmutable $createdAt;

    public function __construct(string $username, string $hashedPassword)
    {
        $this->id = Uuid::v7();
        $this->username = $username;
        $this->password = $hashedPassword;
        $this->createdAt = new \DateTimeImmutable();
    }

    public function getId(): Uuid
    {
        return $this->id;
    }

    public function getUsername(): string
    {
        return $this->username;
    }

    public function getUserIdentifier(): string
    {
        // RegisterRequest rejects a blank username, so this only fails for data written around the API.
        if ('' === $this->username) {
            throw new \LogicException('The user has an empty username.');
        }

        return $this->username;
    }

    /**
     * @return list<string>
     */
    public function getRoles(): array
    {
        return ['ROLE_USER'];
    }

    public function getPassword(): string
    {
        return $this->password;
    }

    public function setPassword(string $hashedPassword): void
    {
        $this->password = $hashedPassword;
    }

    /**
     * Increments the task counter and returns the new number. The caller must hold a write lock
     * on this user row, so that two concurrent requests can't get the same number.
     */
    public function allocateTaskNumber(): int
    {
        return ++$this->lastTaskNumber;
    }

    public function getCreatedAt(): \DateTimeImmutable
    {
        return $this->createdAt;
    }
}
