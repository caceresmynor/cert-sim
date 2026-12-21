import type { ExamQuestion } from "../../../shared/trackSchema.ts";

export const DOMAIN_2_QUESTIONS: readonly ExamQuestion[] = [
  {
    id: "TF004-D2-001",
    domainId: "terraform-fundamentals",
    objectiveId: "2a",
    type: "single-choice",
    accessTier: "free",
    officialDocUrl:
      "https://developer.hashicorp.com/terraform/language/files/dependency-lock",
    officialDocTitle: "Dependency Lock File (.terraform.lock.hcl)",
    verifiedFact: {
      en: "Running terraform init records the exact selected provider versions and package checksums in .terraform.lock.hcl so future runs install identical provider versions.",
      es: "Ejecutar terraform init registra las versiones exactas seleccionadas de cada provider y sus checksums en .terraform.lock.hcl para que futuras ejecuciones instalen versiones idénticas.",
    },
    prompt: {
      en: "A team commits the configuration below along with .terraform.lock.hcl to Git. When another engineer clones the repository and runs terraform init, what does .terraform.lock.hcl guarantee?",
      es: "Un equipo guarda en Git la configuración siguiente junto con .terraform.lock.hcl. Cuando otra persona clona el repositorio y ejecuta terraform init, ¿qué garantiza .terraform.lock.hcl?",
    },
    codeSnippet: `terraform {
  required_version = ">= 1.12.0"

  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "~> 5.90"
    }
  }
}`,
    options: [
      {
        id: "a",
        text: {
          en: "Terraform selects the exact locked provider version and verifies its checksums instead of silently upgrading to a newer 5.x release.",
          es: "Terraform selecciona la versión exacta fijada del provider y verifica sus checksums en lugar de actualizar silenciosamente a una versión 5.x más reciente.",
        },
      },
      {
        id: "b",
        text: {
          en: "Terraform caches the compiled provider binary inside .terraform.lock.hcl so no registry network access is ever required.",
          es: "Terraform almacena en caché el binario compilado del provider dentro de .terraform.lock.hcl para que nunca se necesite acceso de red al registry.",
        },
      },
      {
        id: "c",
        text: {
          en: "Terraform locks the remote state file so no other engineer can run terraform plan concurrently.",
          es: "Terraform bloquea el archivo de state remoto para que ninguna otra persona pueda ejecutar terraform plan de forma concurrente.",
        },
      },
      {
        id: "d",
        text: {
          en: "Terraform pins both provider versions and all remote module versions referenced in the root module.",
          es: "Terraform fija tanto las versiones de los providers como todas las versiones de módulos remotos referenciados en el módulo raíz.",
        },
      },
    ],
    correctOptionIds: ["a"],
    explanation: {
      en: "Option A is correct: .terraform.lock.hcl records exact provider selections and cryptographic checksums so every team member and CI/HCP Terraform run uses the same provider version unless explicitly upgraded (e.g., terraform init -upgrade). Option B is incorrect because provider binaries live in .terraform/providers/, not inside the lock file. Option C confuses dependency locking with backend state locking. Option D is incorrect because .terraform.lock.hcl currently tracks only provider dependencies, not remote module versions.",
      es: "La opción A es correcta: .terraform.lock.hcl registra las versiones exactas de providers y sus checksums criptográficos para que todo el equipo y CI/HCP Terraform usen la misma versión salvo actualización explícita (por ejemplo, terraform init -upgrade). La opción B es incorrecta porque los binarios viven en .terraform/providers/, no en el lock file. La opción C confunde el dependency lock file con el state locking del backend. La opción D es incorrecta porque .terraform.lock.hcl actualmente solo rastrea dependencias de providers, no versiones de módulos remotos.",
    },
  },
  {
    id: "TF004-D2-002",
    domainId: "terraform-fundamentals",
    objectiveId: "2c",
    type: "single-choice",
    accessTier: "free",
    officialDocUrl: "https://developer.hashicorp.com/terraform/language/block/provider",
    officialDocTitle: "provider Block Reference",
    verifiedFact: {
      en: "Multiple configurations of the same provider use the alias meta-argument in additional provider blocks, and resources select an alternate configuration with provider = <PROVIDER>.<ALIAS>.",
      es: "Múltiples configuraciones del mismo provider utilizan el meta-argumento alias en bloques provider adicionales, y los recursos seleccionan una configuración alterna con provider = <PROVIDER>.<ALIAS>.",
    },
    prompt: {
      en: "Given the provider blocks below, how must you configure an aws_s3_bucket resource so Terraform provisions it using the us-west-2 provider configuration?",
      es: "Dados los bloques provider siguientes, ¿cómo debes configurar un recurso aws_s3_bucket para que Terraform lo aprovisione usando la configuración de provider en us-west-2?",
    },
    codeSnippet: `provider "aws" {
  region = "us-east-1"
}

provider "aws" {
  alias  = "west"
  region = "us-west-2"
}`,
    options: [
      {
        id: "a",
        text: {
          en: "Add provider = aws.west inside the aws_s3_bucket resource block.",
          es: "Agregar provider = aws.west dentro del bloque resource aws_s3_bucket.",
        },
      },
      {
        id: "b",
        text: {
          en: "Add alias = \"west\" directly inside the aws_s3_bucket resource block.",
          es: "Agregar alias = \"west\" directamente dentro del bloque resource aws_s3_bucket.",
        },
      },
      {
        id: "c",
        text: {
          en: "Add provider = \"aws.west\" as a quoted string inside the aws_s3_bucket resource block.",
          es: "Agregar provider = \"aws.west\" como cadena entrecomillada dentro del bloque resource aws_s3_bucket.",
        },
      },
      {
        id: "d",
        text: {
          en: "Pass -var=\"provider=west\" when running terraform apply.",
          es: "Pasar -var=\"provider=west\" al ejecutar terraform apply.",
        },
      },
    ],
    correctOptionIds: ["a"],
    explanation: {
      en: "Option A is correct: resources select an alternate aliased provider via the unquoted provider reference meta-argument `provider = aws.west`. Option B is incorrect because `alias` is declared on the `provider` block, not on resources. Option C is incorrect because the `provider` meta-argument takes an unquoted `<PROVIDER>.<ALIAS>` reference rather than a string literal. Option D is incorrect because `-var` sets input variables and cannot assign a resource's provider configuration.",
      es: "La opción A es correcta: los recursos seleccionan un provider con alias mediante el meta-argumento de referencia sin comillas `provider = aws.west`. La opción B es incorrecta porque `alias` se declara en el bloque `provider`, no en los recursos. La opción C es incorrecta porque el meta-argumento `provider` recibe una referencia `<PROVIDER>.<ALIAS>` sin comillas, no una cadena literal. La opción D es incorrecta porque `-var` asigna variables de entrada y no selecciona la configuración de provider de un recurso.",
    },
  },
  {
    id: "TF004-D2-003",
    domainId: "terraform-fundamentals",
    objectiveId: "2a",
    type: "single-choice",
    accessTier: "free",
    officialDocUrl:
      "https://developer.hashicorp.com/terraform/language/providers/requirements",
    officialDocTitle: "Provider Requirements",
    verifiedFact: {
      en: "The pessimistic constraint operator ~> allows only the rightmost version component specified to increment. For example, version = \"~> 5.90\" allows 5.90, 5.91, and 5.99, but excludes 6.0.0.",
      es: "El operador de restricción pesimista ~> permite incrementar únicamente el componente de versión especificado más a la derecha. Por ejemplo, version = \"~> 5.90\" permite 5.90, 5.91 y 5.99, pero excluye 6.0.0.",
    },
    prompt: {
      en: "Which provider versions satisfy the version constraint `version = \"~> 5.90\"` inside a `required_providers` block?",
      es: "¿Qué versiones de provider satisfacen la restricción `version = \"~> 5.90\"` dentro de un bloque `required_providers`?",
    },
    options: [
      {
        id: "a",
        text: {
          en: "Any 5.x release that is 5.90.0 or higher (such as 5.91.2), but less than 6.0.0.",
          es: "Cualquier versión 5.x igual o superior a 5.90.0 (como 5.91.2), pero menor que 6.0.0.",
        },
      },
      {
        id: "b",
        text: {
          en: "Only patch releases within 5.90.x (such as 5.90.1), excluding 5.91.0.",
          es: "Solo versiones de parche dentro de 5.90.x (como 5.90.1), excluyendo 5.91.0.",
        },
      },
      {
        id: "c",
        text: {
          en: "Only the exact version 5.90.0 and no other release.",
          es: "Únicamente la versión exacta 5.90.0 y ninguna otra versión.",
        },
      },
      {
        id: "d",
        text: {
          en: "Any version 5.90.0 or higher, including major release 6.0.0.",
          es: "Cualquier versión 5.90.0 o superior, incluida la versión mayor 6.0.0.",
        },
      },
    ],
    correctOptionIds: ["a"],
    explanation: {
      en: "Option A is correct: `~> 5.90` specifies two version segments, so the rightmost specified segment (minor) may increment (`>= 5.90.0, < 6.0.0`). Option B is incorrect because restricting to patch releases requires three segments (`~> 5.90.0`). Option C describes an exact constraint (`= 5.90.0`). Option D describes `>= 5.90.0`, which permits breaking major upgrades.",
      es: "La opción A es correcta: `~> 5.90` especifica dos segmentos de versión, por lo que el segmento más a la derecha (minor) puede incrementarse (`>= 5.90.0, < 6.0.0`). La opción B es incorrecta porque limitar solo a parches requiere tres segmentos (`~> 5.90.0`). La opción C describe una restricción exacta (`= 5.90.0`). La opción D describe `>= 5.90.0`, que sí permitiría actualizaciones mayores con cambios incompatibles.",
    },
  },
  {
    id: "TF004-D2-004",
    domainId: "terraform-fundamentals",
    objectiveId: "2b",
    type: "true-false",
    accessTier: "free",
    officialDocUrl: "https://developer.hashicorp.com/terraform/language/providers",
    officialDocTitle: "Providers Overview",
    verifiedFact: {
      en: "Providers are distributed and versioned separately from the Terraform CLI binary; each provider has its own release cadence and must be installed during terraform init.",
      es: "Los providers se distribuyen y versionan por separado del binario de Terraform CLI; cada provider tiene su propia cadencia de lanzamientos y debe instalarse durante terraform init.",
    },
    prompt: {
      en: "Cloud provider plugins such as hashicorp/aws and hashicorp/azurerm are bundled directly inside the Terraform CLI binary and share Terraform's exact version number.",
      es: "Los plugins de providers cloud como hashicorp/aws y hashicorp/azurerm vienen empaquetados directamente dentro del binario de Terraform CLI y comparten el número de versión exacto de Terraform.",
    },
    options: [
      {
        id: "true",
        text: {
          en: "True",
          es: "Verdadero",
        },
      },
      {
        id: "false",
        text: {
          en: "False",
          es: "Falso",
        },
      },
    ],
    correctOptionIds: ["false"],
    explanation: {
      en: "The correct answer is False. Providers are independent plugins released on their own schedules with independent version numbers (for example, Terraform 1.12 using AWS provider 5.x) and are downloaded by `terraform init`. True is incorrect because only a small built-in provider (`terraform_data`) ships with Terraform core.",
      es: "La respuesta correcta es Falso: los providers son plugins independientes publicados con sus propios ciclos de lanzamiento y números de versión propios (por ejemplo, Terraform 1.12 usando el provider de AWS 5.x), y se descargan mediante `terraform init`. La afirmación es falsa porque únicamente recursos integrados como `terraform_data` forman parte del binario base de Terraform.",
    },
  },
  {
    id: "TF004-D2-005",
    domainId: "terraform-fundamentals",
    objectiveId: "2d",
    type: "multiple-select",
    accessTier: "free",
    officialDocUrl: "https://developer.hashicorp.com/terraform/language/state/purpose",
    officialDocTitle: "Purpose of Terraform State",
    verifiedFact: {
      en: "Terraform state maps configuration resources to real-world remote objects, stores metadata such as resource dependencies for deletion ordering, and caches resource attributes to improve performance on large infrastructures.",
      es: "El state de Terraform mapea los recursos de la configuración con objetos remotos reales, almacena metadatos como dependencias para el orden de destrucción y guarda en caché atributos de recursos para mejorar el rendimiento en infraestructuras grandes.",
    },
    prompt: {
      en: "Which TWO core purposes does Terraform state serve when managing infrastructure?",
      es: "¿Cuáles DOS propósitos fundamentales cumple el state de Terraform al gestionar infraestructura?",
    },
    options: [
      {
        id: "a",
        text: {
          en: "It maps resource addresses in your HCL configuration to real-world remote object IDs.",
          es: "Mapea las direcciones de recursos en tu configuración HCL con los identificadores reales de los objetos remotos.",
        },
      },
      {
        id: "b",
        text: {
          en: "It tracks metadata such as resource dependencies so Terraform can destroy removed resources in the right order.",
          es: "Rastrea metadatos como las dependencias entre recursos para que Terraform pueda destruir recursos eliminados en el orden correcto.",
        },
      },
      {
        id: "c",
        text: {
          en: "It automatically encrypts all sensitive resource attributes with AES-256 inside local terraform.tfstate files.",
          es: "Cifra automáticamente con AES-256 todos los atributos sensibles dentro de los archivos locales terraform.tfstate.",
        },
      },
      {
        id: "d",
        text: {
          en: "It replaces the need to keep .tf configuration files once infrastructure has been provisioned.",
          es: "Reemplaza la necesidad de conservar los archivos de configuración .tf una vez aprovisionada la infraestructura.",
        },
      },
    ],
    correctOptionIds: ["a", "b"],
    explanation: {
      en: "Options A and B are correct: state provides the binding between HCL resource addresses and real remote IDs, and records dependency metadata needed when resources are deleted from configuration. Option C is incorrect because local `terraform.tfstate` files are plain-text JSON and may contain sensitive values in cleartext. Option D is incorrect because state records current reality, while `.tf` files define the desired target configuration.",
      es: "Las opciones A y B son correctas: el state establece el vínculo entre las direcciones de recursos en HCL y los IDs reales en la nube, y registra metadatos de dependencias necesarios cuando se eliminan recursos de la configuración. La opción C es incorrecta porque el archivo local `terraform.tfstate` es JSON en texto plano y puede contener valores sensibles sin cifrar. La opción D es incorrecta porque el state refleja la realidad actual, mientras que los archivos `.tf` definen la configuración deseada.",
    },
  },
];
