<?php

declare(strict_types=1);

/*
 * The entity manager for phpstan/phpstan-doctrine, so PHPStan knows the entity mapping and the
 * result types of queries.
 */

use App\Kernel;
use Symfony\Component\Dotenv\Dotenv;

require dirname(__DIR__).'/vendor/autoload.php';

(new Dotenv())->bootEnv(dirname(__DIR__).'/.env');

$kernel = new Kernel('dev', true);
$kernel->boot();

return $kernel->getContainer()->get('doctrine')->getManager();
