<?php

declare(strict_types=1);

namespace App\Task;

use Symfony\Component\DependencyInjection\Attribute\Autowire;

final readonly class TaskKeyFormatter
{
    private const MAX_NUMBER = 2147483647;

    public function __construct(
        #[Autowire(param: 'app.task_key.prefix')]
        private string $prefix,
        #[Autowire(param: 'app.task_key.digits')]
        private int $digits,
    ) {
    }

    public function format(int $number): string
    {
        return $this->prefix.str_pad((string) $number, $this->digits, '0', \STR_PAD_LEFT);
    }

    /**
     * Returns the task number of a key, or null when the key is not in the canonical format
     * (wrong prefix, missing zero padding, non-digits) or the number is out of range.
     */
    public function parse(string $key): ?int
    {
        if (!str_starts_with($key, $this->prefix)) {
            return null;
        }

        $digits = substr($key, \strlen($this->prefix));
        if (1 !== preg_match('/^\d+$/', $digits)) {
            return null;
        }

        $number = (int) $digits;

        // Round-trip check: rejects ZEN1 or ZEN000001, so every task has exactly one valid key.
        return $number > 0 && $number <= self::MAX_NUMBER && $this->format($number) === $key ? $number : null;
    }
}
