import type { ExamQuestion } from "../../shared/trackSchema.ts";

export const TERRAFORM_004_SEED_QUESTIONS: readonly ExamQuestion[] = [
  // Domain 1: Infrastructure as Code (IaC) with Terraform
  {
    id: "TF004-D1-001",
    domainId: "iac-concepts",
    objectiveId: "1a",
    type: "true-false",
    accessTier: "free",
    officialDocUrl: "https://developer.hashicorp.com/terraform/intro",
    officialDocTitle: "What is Terraform?",
    verifiedFact: {
      en: "Terraform configuration files are declarative: you describe the desired end state, and Terraform builds a resource graph to resolve dependencies and create or modify non-dependent resources in parallel.",
      es: "Los archivos de configuración de Terraform son declarativos: describes el estado final deseado y Terraform construye un grafo de recursos para resolver dependencias y crear o modificar en paralelo los recursos independientes.",
    },
    prompt: {
      en: "Because Terraform configuration files are declarative, you must write resource blocks in the exact sequential order in which infrastructure should be created.",
      es: "Debido a que los archivos de configuración de Terraform son declarativos, debes escribir los bloques resource en el orden secuencial exacto en el que debe crearse la infraestructura.",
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
      en: "False is correct. Terraform uses a declarative model where you define the target end state rather than step-by-step procedural instructions. Terraform builds a dependency graph from resource references and explicit depends_on arguments, then processes independent resources in parallel. True is incorrect because block order in .tf files does not dictate execution order.",
      es: "Falso es correcto. Terraform utiliza un modelo declarativo en el que defines el estado final deseado en lugar de instrucciones procedurales paso a paso. Terraform construye un grafo de dependencias a partir de referencias entre recursos y argumentos depends_on explícitos, y procesa en paralelo los recursos independientes. Verdadero es incorrecto porque el orden de los bloques en los archivos .tf no determina el orden de ejecución.",
    },
  },
  {
    id: "TF004-D1-002",
    domainId: "iac-concepts",
    objectiveId: "1c",
    type: "multiple-select",
    accessTier: "free",
    officialDocUrl: "https://developer.hashicorp.com/terraform/intro",
    officialDocTitle: "What is Terraform?",
    verifiedFact: {
      en: "Terraform uses provider plugins to interact with cloud, on-premises, and SaaS APIs through a single Write, Plan, and Apply workflow.",
      es: "Terraform utiliza plugins llamados providers para interactuar con APIs de nube, on-premises y SaaS mediante un único flujo Write, Plan y Apply.",
    },
    prompt: {
      en: "Which TWO statements accurately describe how Terraform supports multi-cloud and service-agnostic workflows?",
      es: "¿Cuáles DOS afirmaciones describen con precisión cómo Terraform soporta flujos multi-cloud y agnósticos de servicio?",
    },
    options: [
      {
        id: "a",
        text: {
          en: "Terraform uses provider plugins to manage resources across different cloud platforms, on-premises infrastructure, and SaaS APIs.",
          es: "Terraform usa plugins de provider para gestionar recursos en distintas plataformas cloud, infraestructura on-premises y APIs SaaS.",
        },
      },
      {
        id: "b",
        text: {
          en: "Terraform automatically translates AWS resource definitions into equivalent Azure or Google Cloud resources without changing resource types.",
          es: "Terraform traduce automáticamente definiciones de recursos de AWS a recursos equivalentes de Azure o Google Cloud sin cambiar los tipos de recurso.",
        },
      },
      {
        id: "c",
        text: {
          en: "Teams can apply a single consistent Write, Plan, and Apply workflow across multiple providers in the same configuration.",
          es: "Los equipos pueden aplicar un único flujo consistente Write, Plan y Apply sobre múltiples providers dentro de la misma configuración.",
        },
      },
      {
        id: "d",
        text: {
          en: "Terraform requires a separate state engine binary installed for each cloud vendor you target.",
          es: "Terraform requiere instalar un motor binario de state independiente por cada proveedor cloud objetivo.",
        },
      },
    ],
    correctOptionIds: ["a", "c"],
    explanation: {
      en: "Options A and C are correct: Terraform relies on provider plugins to communicate with virtually any accessible API (cloud, on-prem, DNS, SaaS) while preserving one consistent Write-Plan-Apply workflow. Option B is incorrect because Terraform is cloud-agnostic in workflow, not a generic abstraction that auto-converts AWS resource types into Azure or GCP resources. Option D is incorrect because a single Terraform CLI binary orchestrates multiple provider plugins.",
      es: "Las opciones A y C son correctas: Terraform depende de plugins de provider para comunicarse con prácticamente cualquier API accesible (cloud, on-prem, DNS, SaaS) manteniendo un único flujo consistente Write-Plan-Apply. La opción B es incorrecta porque Terraform es agnóstico de nube en su flujo de trabajo, no una capa que convierta automáticamente recursos de AWS en recursos de Azure o GCP. La opción D es incorrecta porque un único binario de Terraform CLI orquesta múltiples plugins de provider.",
    },
  },

  // Domain 2: Terraform fundamentals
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

  // Domain 3: Core Terraform workflow
  {
    id: "TF004-D3-001",
    domainId: "core-workflow",
    objectiveId: "3c",
    type: "true-false",
    accessTier: "free",
    officialDocUrl: "https://developer.hashicorp.com/terraform/cli/commands/validate",
    officialDocTitle: "Command: terraform validate",
    verifiedFact: {
      en: "terraform validate checks configuration syntax and internal consistency locally without accessing any remote services such as remote state or provider APIs.",
      es: "terraform validate verifica la sintaxis y la consistencia interna de la configuración de forma local, sin acceder a servicios remotos como el state remoto ni las APIs del provider.",
    },
    prompt: {
      en: "Running terraform validate connects to your configured cloud provider APIs to verify whether remote resource names already exist.",
      es: "Ejecutar terraform validate se conecta a las APIs del proveedor cloud configurado para verificar si los nombres de recursos remotos ya existen.",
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
      en: "False is correct. `terraform validate` runs purely offline against the initialized working directory to verify HCL syntax, attribute names, and value types without querying remote APIs or remote state. Checking remote infrastructure requires `terraform plan` or `terraform apply`. True is incorrect because `terraform validate` never contacts external cloud APIs.",
      es: "Falso es correcto. `terraform validate` se ejecuta de forma local sobre el directorio inicializado para verificar sintaxis HCL, nombres de atributos y tipos de valores sin consultar APIs remotas ni el state remoto. Consultar la infraestructura remota requiere `terraform plan` o `terraform apply`. Verdadero es incorrecto porque `terraform validate` nunca contacta APIs externas de la nube.",
    },
  },
  {
    id: "TF004-D3-002",
    domainId: "core-workflow",
    objectiveId: "3e",
    type: "multiple-select",
    accessTier: "free",
    officialDocUrl: "https://developer.hashicorp.com/terraform/cli/commands/apply",
    officialDocTitle: "Command: terraform apply",
    verifiedFact: {
      en: "When run without a saved plan file, terraform apply generates a new execution plan, prompts for confirmation (unless -auto-approve is used), executes the approved infrastructure actions, and updates state.",
      es: "Cuando se ejecuta sin un archivo de plan guardado, terraform apply genera un nuevo plan de ejecución, solicita confirmación (salvo con -auto-approve), ejecuta las acciones aprobadas en la infraestructura y actualiza el state.",
    },
    prompt: {
      en: "Which TWO actions occur by default when you run terraform apply without passing a saved plan file?",
      es: "¿Cuáles DOS acciones ocurren por defecto al ejecutar terraform apply sin pasar un archivo de plan guardado?",
    },
    options: [
      {
        id: "a",
        text: {
          en: "Terraform generates a new execution plan and prompts for interactive approval before modifying infrastructure.",
          es: "Terraform genera un nuevo plan de ejecución y solicita aprobación interactiva antes de modificar la infraestructura.",
        },
      },
      {
        id: "b",
        text: {
          en: "Terraform downloads missing provider plugins automatically so terraform init is no longer necessary.",
          es: "Terraform descarga automáticamente los plugins de provider faltantes, haciendo innecesario ejecutar terraform init.",
        },
      },
      {
        id: "c",
        text: {
          en: "After approval, Terraform applies the planned changes and updates the state with the resulting remote objects.",
          es: "Tras la aprobación, Terraform aplica los cambios planificados y actualiza el state con los objetos remotos resultantes.",
        },
      },
      {
        id: "d",
        text: {
          en: "Terraform automatically reformats all .tf files in place to canonical HCL style.",
          es: "Terraform reformatea automáticamente todos los archivos .tf al estilo canónico de HCL.",
        },
      },
    ],
    correctOptionIds: ["a", "c"],
    explanation: {
      en: "Options A and C are correct: without a saved plan file, `terraform apply` runs an implicit plan, prompts the user to approve, executes the create/update/destroy actions, and updates state. Option B is incorrect because `terraform init` is required to install provider plugins and modules. Option D is incorrect because canonical formatting is performed by `terraform fmt`, not `terraform apply`.",
      es: "Las opciones A y C son correctas: sin un archivo de plan guardado, `terraform apply` genera un plan implícito, solicita aprobación, ejecuta las acciones de creación/actualización/destrucción y actualiza el state. La opción B es incorrecta porque `terraform init` es obligatorio para instalar plugins de providers y módulos. La opción D es incorrecta porque el formateo canónico corresponde a `terraform fmt`, no a `terraform apply`.",
    },
  },

  // Domain 4: Terraform configuration (Terraform 1.12 new 004 topics: check blocks & ephemeral/write-only)
  {
    id: "TF004-D4-001",
    domainId: "terraform-configuration",
    objectiveId: "4g",
    type: "single-choice",
    accessTier: "free",
    officialDocUrl: "https://developer.hashicorp.com/terraform/language/block/check",
    officialDocTitle: "check Block Reference",
    verifiedFact: {
      en: "Terraform evaluates check blocks as the final step of plan or apply. When a check block assertion evaluates to false, Terraform emits a warning and continues executing without blocking the operation.",
      es: "Terraform evalúa los bloques check como paso final de plan o apply. Cuando una aserción de un bloque check resulta falsa, Terraform emite una advertencia y continúa la ejecución sin bloquear la operación.",
    },
    prompt: {
      en: "During terraform apply, the nested data source in the check block below returns HTTP 503. How does Terraform respond?",
      es: "Durante terraform apply, el data source anidado en el bloque check siguiente devuelve HTTP 503. ¿Cómo responde Terraform?",
    },
    codeSnippet: `check "health_endpoint" {
  data "http" "app" {
    url = "https://status.example.internal/health"
  }

  assert {
    condition     = data.http.app.status_code == 200
    error_message = "Application health endpoint did not return HTTP 200."
  }
}`,
    options: [
      {
        id: "a",
        text: {
          en: "Terraform reports a warning with the error_message and continues completing the apply operation without blocking it.",
          es: "Terraform reporta una advertencia con el error_message y continúa completando la operación apply sin bloquearla.",
        },
      },
      {
        id: "b",
        text: {
          en: "Terraform fails the apply with an error and automatically rolls back every resource created during the run.",
          es: "Terraform falla el apply con un error y revierte automáticamente cada recurso creado durante la ejecución.",
        },
      },
      {
        id: "c",
        text: {
          en: "Terraform halts execution before creating any resources because check blocks always run before the resource graph.",
          es: "Terraform detiene la ejecución antes de crear cualquier recurso porque los bloques check siempre se ejecutan antes del grafo de recursos.",
        },
      },
      {
        id: "d",
        text: {
          en: "Terraform silently marks the check as passed because nested data sources are only evaluated in HCP Terraform.",
          es: "Terraform marca silenciosamente el check como aprobado porque los data sources anidados solo se evalúan en HCP Terraform.",
        },
      },
    ],
    correctOptionIds: ["a"],
    explanation: {
      en: "Option A is correct: unlike `precondition` and `postcondition` blocks (which produce errors and halt actions), `check` blocks execute at the end of plan/apply and report failed assertions as non-blocking warnings. Option B is incorrect because `check` blocks never fail/block the run and Terraform does not automatically roll back applied resources. Option C is incorrect because `check` blocks execute as the final step of plan/apply. Option D is incorrect because `check` blocks evaluate locally during CLI plan/apply as well as continuously in HCP Terraform health assessments.",
      es: "La opción A es correcta: a diferencia de `precondition` y `postcondition` (que generan errores y detienen acciones), los bloques `check` se ejecutan al final de plan/apply y reportan aserciones fallidas como advertencias no bloqueantes. La opción B es incorrecta porque los bloques `check` nunca bloquean la ejecución y Terraform no hace rollback automático de recursos aplicados. La opción C es incorrecta porque los bloques `check` se evalúan como último paso de plan/apply. La opción D es incorrecta porque los bloques `check` se evalúan localmente en CLI plan/apply y también de forma continua en las evaluaciones de salud de HCP Terraform.",
    },
  },
  {
    id: "TF004-D4-002",
    domainId: "terraform-configuration",
    objectiveId: "4h",
    type: "multiple-select",
    accessTier: "free",
    officialDocUrl:
      "https://developer.hashicorp.com/terraform/language/manage-sensitive-data/write-only",
    officialDocTitle: "Use Temporary Write-Only Arguments",
    verifiedFact: {
      en: "Ephemeral resources and write-only arguments (such as password_wo) are omitted from both plan and state files. Providers expose companion version arguments (such as password_wo_version) stored in state so Terraform can detect when to rotate a write-only value.",
      es: "Los recursos ephemeral y los argumentos write-only (como password_wo) se omiten tanto de los archivos de plan como del state. Los providers exponen argumentos de versión complementarios (como password_wo_version) almacenados en el state para que Terraform detecte cuándo rotar un valor write-only.",
    },
    prompt: {
      en: "Review the Terraform 1.12 configuration below. Which TWO statements accurately describe how ephemeral resources and write-only arguments behave?",
      es: "Revisa la siguiente configuración de Terraform 1.12. ¿Cuáles DOS afirmaciones describen con precisión el comportamiento de los recursos ephemeral y los argumentos write-only?",
    },
    codeSnippet: `ephemeral "random_password" "db_secret" {
  length = 24
}

resource "aws_db_instance" "primary" {
  identifier          = "orders-db"
  engine              = "postgres"
  instance_class      = "db.t4g.micro"
  allocated_storage   = 20
  username            = "app_admin"
  password_wo         = ephemeral.random_password.db_secret.result
  password_wo_version = 1
}`,
    options: [
      {
        id: "a",
        text: {
          en: "Neither ephemeral.random_password.db_secret.result nor password_wo is persisted in Terraform state or saved plan files.",
          es: "Ni ephemeral.random_password.db_secret.result ni password_wo se persisten en el state de Terraform ni en archivos de plan guardados.",
        },
      },
      {
        id: "b",
        text: {
          en: "Incrementing password_wo_version (which is stored in state) signals Terraform and the provider to apply an updated password_wo value.",
          es: "Incrementar password_wo_version (que sí se almacena en el state) indica a Terraform y al provider que apliquen un nuevo valor de password_wo.",
        },
      },
      {
        id: "c",
        text: {
          en: "Adding sensitive = true to a standard variable also prevents its value from ever being written to the state file.",
          es: "Agregar sensitive = true a una variable estándar también evita que su valor se escriba en el archivo de state.",
        },
      },
      {
        id: "d",
        text: {
          en: "You can export ephemeral.random_password.db_secret.result in a root module output block with ephemeral = true.",
          es: "Puedes exportar ephemeral.random_password.db_secret.result en un bloque output del módulo raíz con ephemeral = true.",
        },
      },
    ],
    correctOptionIds: ["a", "b"],
    explanation: {
      en: "Options A and B are correct: Terraform omits ephemeral resource values and write-only arguments from both state and plan artifacts, and providers pair write-only arguments with a tracked version attribute (like `password_wo_version`) to trigger updates. Option C is incorrect because `sensitive = true` only redacts CLI/UI output while still persisting values in state. Option D is incorrect because `ephemeral = true` is allowed on child module outputs, not on root module outputs.",
      es: "Las opciones A y B son correctas: Terraform omite los valores de recursos ephemeral y argumentos write-only tanto del state como de los archivos de plan, y los providers acompañan los argumentos write-only con un atributo de versión rastreado en el state (como `password_wo_version`) para disparar actualizaciones. La opción C es incorrecta porque `sensitive = true` solo oculta valores en la salida CLI/UI pero igualmente los guarda en el state. La opción D es incorrecta porque `ephemeral = true` solo se permite en outputs de módulos hijo, no en outputs del módulo raíz.",
    },
  },

  // Domain 5: Terraform modules
  {
    id: "TF004-D5-001",
    domainId: "terraform-modules",
    objectiveId: "5b",
    type: "single-choice",
    accessTier: "free",
    officialDocUrl: "https://developer.hashicorp.com/terraform/language/block/module",
    officialDocTitle: "module Block Reference",
    verifiedFact: {
      en: "Resources inside a child module are encapsulated; a parent module can only access values that the child module explicitly exposes via output blocks using module.<MODULE_NAME>.<OUTPUT_NAME>.",
      es: "Los recursos dentro de un módulo hijo están encapsulados; un módulo padre solo puede acceder a valores que el módulo hijo exponga explícitamente mediante bloques output usando module.<MODULE_NAME>.<OUTPUT_NAME>.",
    },
    prompt: {
      en: "The root module calls a child module named network that creates an aws_vpc resource named main and declares output \"vpc_id\". How should a resource in the root module reference that VPC ID?",
      es: "El módulo raíz invoca un módulo hijo llamado network que crea un recurso aws_vpc llamado main y declara output \"vpc_id\". ¿Cómo debe referenciar ese VPC ID un recurso en el módulo raíz?",
    },
    codeSnippet: `module "network" {
  source = "./modules/network"
  cidr   = "10.20.0.0/16"
}`,
    options: [
      {
        id: "a",
        text: {
          en: "module.network.vpc_id",
          es: "module.network.vpc_id",
        },
      },
      {
        id: "b",
        text: {
          en: "module.network.aws_vpc.main.id",
          es: "module.network.aws_vpc.main.id",
        },
      },
      {
        id: "c",
        text: {
          en: "aws_vpc.network_main.id",
          es: "aws_vpc.network_main.id",
        },
      },
      {
        id: "d",
        text: {
          en: "var.network.vpc_id",
          es: "var.network.vpc_id",
        },
      },
    ],
    correctOptionIds: ["a"],
    explanation: {
      en: "Option A is correct: parent modules reference child module outputs using `module.<MODULE_NAME>.<OUTPUT_NAME>`. Option B is incorrect because parent modules cannot reach directly into a child module's internal resource attributes without an output block. Option C is incorrect because child module resources do not automatically merge into the root module namespace. Option D is incorrect because `var.` references input variables of the current module, not child module outputs.",
      es: "La opción A es correcta: los módulos padre referencian outputs de módulos hijo con `module.<MODULE_NAME>.<OUTPUT_NAME>`. La opción B es incorrecta porque un módulo padre no puede acceder directamente a los atributos internos de recursos de un módulo hijo sin un bloque output. La opción C es incorrecta porque los recursos de un módulo hijo no se fusionan en el espacio de nombres del módulo raíz. La opción D es incorrecta porque `var.` referencia variables de entrada del módulo actual, no outputs de módulos hijo.",
    },
  },
  {
    id: "TF004-D5-002",
    domainId: "terraform-modules",
    objectiveId: "5d",
    type: "true-false",
    accessTier: "free",
    officialDocUrl:
      "https://developer.hashicorp.com/terraform/language/files/dependency-lock",
    officialDocTitle: "Dependency Lock File (.terraform.lock.hcl)",
    verifiedFact: {
      en: "Terraform's dependency lock file (.terraform.lock.hcl) tracks only provider dependencies; Terraform does not record selected remote module versions in the lock file.",
      es: "El archivo de bloqueo de dependencias (.terraform.lock.hcl) de Terraform solo rastrea dependencias de providers; Terraform no guarda versiones seleccionadas de módulos remotos en dicho archivo.",
    },
    prompt: {
      en: "Terraform automatically records the exact selected versions of remote Terraform Registry modules inside .terraform.lock.hcl.",
      es: "Terraform registra automáticamente las versiones exactas seleccionadas de los módulos remotos del Terraform Registry dentro de .terraform.lock.hcl.",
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
      en: "False is correct. The dependency lock file (`.terraform.lock.hcl`) tracks only provider dependencies. For remote registry modules, Terraform always selects the newest version matching the `version` constraint in the `module` block during initialization, so you should specify an exact or tightly constrained `version` argument to keep module versions deterministic. True is incorrect because modules are never locked in `.terraform.lock.hcl`.",
      es: "Falso es correcto. El dependency lock file (`.terraform.lock.hcl`) únicamente rastrea dependencias de providers. Para módulos remotos del registry, Terraform selecciona siempre la versión más reciente que cumpla la restricción `version` del bloque `module` al inicializar, por lo que conviene fijar una restricción `version` exacta o acotada. Verdadero es incorrecto porque los módulos nunca se bloquean en `.terraform.lock.hcl`.",
    },
  },

  // Domain 6: Terraform state management
  {
    id: "TF004-D6-001",
    domainId: "state-management",
    objectiveId: "6b",
    type: "single-choice",
    accessTier: "free",
    officialDocUrl: "https://developer.hashicorp.com/terraform/language/state/locking",
    officialDocTitle: "State: Locking",
    verifiedFact: {
      en: "When supported by the configured backend, Terraform acquires a state lock automatically on all operations that could write state; if acquiring the lock fails, Terraform does not continue.",
      es: "Cuando el backend configurado lo soporta, Terraform adquiere un state lock automáticamente en todas las operaciones que podrían escribir en el state; si falla al adquirir el bloqueo, Terraform no continúa.",
    },
    prompt: {
      en: "Two engineers trigger terraform apply simultaneously against a workspace backed by a remote backend that supports state locking. What happens to the second run by default?",
      es: "Dos ingenieros ejecutan terraform apply simultáneamente sobre un workspace respaldado por un backend remoto que soporta state locking. ¿Qué sucede por defecto con la segunda ejecución?",
    },
    options: [
      {
        id: "a",
        text: {
          en: "Terraform fails to acquire the state lock and aborts the second run to prevent state corruption.",
          es: "Terraform falla al adquirir el state lock y detiene la segunda ejecución para evitar corrupción del state.",
        },
      },
      {
        id: "b",
        text: {
          en: "Terraform merges both state updates automatically using Git three-way conflict resolution.",
          es: "Terraform fusiona automáticamente ambas actualizaciones de state usando resolución de conflictos de tres vías de Git.",
        },
      },
      {
        id: "c",
        text: {
          en: "Terraform automatically switches the second run to the local backend and writes terraform.tfstate on disk.",
          es: "Terraform cambia automáticamente la segunda ejecución al backend local y escribe terraform.tfstate en disco.",
        },
      },
      {
        id: "d",
        text: {
          en: "State locking is disabled by default unless you pass -lock=true on the command line.",
          es: "El state locking está deshabilitado por defecto a menos que pases -lock=true en la línea de comandos.",
        },
      },
    ],
    correctOptionIds: ["a"],
    explanation: {
      en: "Option A is correct: state locking happens automatically for any operation that could write state whenever the backend supports it, and if Terraform cannot acquire the lock, it halts rather than risking state corruption. Option B is incorrect because Terraform does not three-way merge concurrent state writes. Option C is incorrect because a lock contention error does not switch backends to local. Option D is incorrect because locking is enabled by default (`-lock=false` is needed to disable it, which HashiCorp discourages).",
      es: "La opción A es correcta: el state locking ocurre automáticamente en toda operación que pueda escribir en el state cuando el backend lo soporta y, si Terraform no logra adquirir el bloqueo, se detiene para evitar corrupción del state. La opción B es incorrecta porque Terraform no fusiona escrituras concurrentes al state. La opción C es incorrecta porque un conflicto de bloqueo no cambia el backend a local. La opción D es incorrecta porque el bloqueo está activo por defecto (`-lock=false` sirve para desactivarlo y HashiCorp no lo recomienda).",
    },
  },
  {
    id: "TF004-D6-002",
    domainId: "state-management",
    objectiveId: "6d",
    type: "single-choice",
    accessTier: "free",
    officialDocUrl: "https://developer.hashicorp.com/terraform/language/block/removed",
    officialDocTitle: "removed Block Reference",
    verifiedFact: {
      en: "A removed block instructs Terraform to remove a resource from state; setting lifecycle { destroy = false } removes the resource from state without destroying the real remote object.",
      es: "Un bloque removed indica a Terraform que elimine un recurso del state; establecer lifecycle { destroy = false } elimina el recurso del state sin destruir el objeto remoto real.",
    },
    prompt: {
      en: "You delete the resource \"aws_s3_bucket\" \"legacy_archive\" block from your configuration and add the removed block below. What happens when you run terraform apply?",
      es: "Eliminas el bloque resource \"aws_s3_bucket\" \"legacy_archive\" de tu configuración y agregas el bloque removed siguiente. ¿Qué ocurre al ejecutar terraform apply?",
    },
    codeSnippet: `removed {
  from = aws_s3_bucket.legacy_archive

  lifecycle {
    destroy = false
  }
}`,
    options: [
      {
        id: "a",
        text: {
          en: "Terraform removes aws_s3_bucket.legacy_archive from state while leaving the actual S3 bucket intact in AWS.",
          es: "Terraform elimina aws_s3_bucket.legacy_archive del state dejando intacto el bucket S3 real en AWS.",
        },
      },
      {
        id: "b",
        text: {
          en: "Terraform destroys the S3 bucket in AWS and keeps an empty placeholder entry in state.",
          es: "Terraform destruye el bucket S3 en AWS y mantiene una entrada vacía de marcador en el state.",
        },
      },
      {
        id: "c",
        text: {
          en: "Terraform renames the bucket address in state without altering management ownership.",
          es: "Terraform renombra la dirección del bucket en el state sin alterar la gestión del recurso.",
        },
      },
      {
        id: "d",
        text: {
          en: "Terraform throws a syntax error because destroy = false is only valid inside a resource block's lifecycle block.",
          es: "Terraform lanza un error de sintaxis porque destroy = false solo es válido dentro del bloque lifecycle de un bloque resource.",
        },
      },
    ],
    correctOptionIds: ["a"],
    explanation: {
      en: "Option A is correct: a `removed` block with `lifecycle { destroy = false }` declaratively forgets the resource from Terraform state without destroying the underlying cloud object, making state refactoring reviewable in plan output. Option B is incorrect because `destroy = false` explicitly prevents destroying the real object (omitting it or setting `destroy = true` destroys it). Option C describes a `moved` block rather than a `removed` block. Option D is incorrect because `destroy` is the exact lifecycle argument supported inside a `removed` block.",
      es: "La opción A es correcta: un bloque `removed` con `lifecycle { destroy = false }` elimina declarativamente el recurso del state de Terraform sin destruir el objeto real en la nube, permitiendo revisar el cambio en el plan. La opción B es incorrecta porque `destroy = false` evita explícitamente destruir el objeto real (solo se destruye si `destroy = true`). La opción C describe un bloque `moved`, no un bloque `removed`. La opción D es incorrecta porque `destroy` es precisamente el argumento de `lifecycle` soportado dentro de un bloque `removed`.",
    },
  },

  // Domain 7: Maintain infrastructure with Terraform
  {
    id: "TF004-D7-001",
    domainId: "maintain-infrastructure",
    objectiveId: "7a",
    type: "single-choice",
    accessTier: "free",
    officialDocUrl: "https://developer.hashicorp.com/terraform/language/block/import",
    officialDocTitle: "import Block Reference",
    verifiedFact: {
      en: "The declarative import block binds an existing remote resource into Terraform state during plan and apply without destroying the existing resource, and can pair with terraform plan -generate-config-out to draft HCL configuration.",
      es: "El bloque declarativo import vincula un recurso remoto existente al state de Terraform durante plan y apply sin destruirlo, y puede combinarse con terraform plan -generate-config-out para generar un borrador de configuración HCL.",
    },
    prompt: {
      en: "You want to bring an existing manually created AWS security group into Terraform management in a reviewable CI/CD pull request workflow using the block below. Which statement is true?",
      es: "Quieres incorporar un security group de AWS creado manualmente a la gestión de Terraform mediante un flujo revisable de pull request en CI/CD usando el bloque siguiente. ¿Qué afirmación es verdadera?",
    },
    codeSnippet: `import {
  to = aws_security_group.web_ingress
  id = "sg-0a1b2c3d4e5f67890"
}`,
    options: [
      {
        id: "a",
        text: {
          en: "Terraform previews the import during terraform plan, can generate starter HCL with -generate-config-out, and writes the resource into state on terraform apply without recreating it.",
          es: "Terraform previsualiza la importación durante terraform plan, puede generar HCL inicial con -generate-config-out y escribe el recurso en el state en terraform apply sin recrearlo.",
        },
      },
      {
        id: "b",
        text: {
          en: "The import block immediately modifies the remote state file as soon as you run terraform validate.",
          es: "El bloque import modifica inmediatamente el archivo de state remoto en cuanto ejecutas terraform validate.",
        },
      },
      {
        id: "c",
        text: {
          en: "Terraform destroys the existing security group and creates an identical replacement under the address aws_security_group.web_ingress.",
          es: "Terraform destruye el security group existente y crea un reemplazo idéntico bajo la dirección aws_security_group.web_ingress.",
        },
      },
      {
        id: "d",
        text: {
          en: "After the import completes, you must leave the import block in your configuration permanently or Terraform will destroy the resource on the next apply.",
          es: "Tras completarse la importación, debes dejar el bloque import permanentemente en la configuración o Terraform destruirá el recurso en el siguiente apply.",
        },
      },
    ],
    correctOptionIds: ["a"],
    explanation: {
      en: "Option A is correct: declarative `import` blocks integrate directly into the standard `terraform plan` / `terraform apply` workflow, support `-generate-config-out` to scaffold resource HCL, and adopt the existing remote object into state without destroying it. Option B is incorrect because `terraform validate` never touches state or remote APIs. Option C is incorrect because importing adopts the existing object in place. Option D is incorrect because `import` blocks are idempotent and can safely be removed once the resource is in state and defined by a `resource` block.",
      es: "La opción A es correcta: los bloques declarativos `import` se integran directamente en el flujo estándar `terraform plan` / `terraform apply`, soportan `-generate-config-out` para generar HCL inicial y adoptan el objeto remoto existente en el state sin destruirlo. La opción B es incorrecta porque `terraform validate` nunca toca el state ni las APIs remotas. La opción C es incorrecta porque importar adopta el objeto existente sin recrearlo. La opción D es incorrecta porque los bloques `import` son idempotentes y pueden eliminarse de forma segura una vez que el recurso ya está en el state y tiene su bloque `resource`.",
    },
  },
  {
    id: "TF004-D7-002",
    domainId: "maintain-infrastructure",
    objectiveId: "7c",
    type: "multiple-select",
    accessTier: "free",
    officialDocUrl: "https://developer.hashicorp.com/terraform/internals/debugging",
    officialDocTitle: "Enable Logs to Debug Terraform",
    verifiedFact: {
      en: "TF_LOG enables detailed logs on stderr at levels TRACE, DEBUG, INFO, WARN, ERROR, or JSON. TF_LOG_PATH persists logs to a file, but TF_LOG (or TF_LOG_CORE / TF_LOG_PROVIDER) must also be set for logging to be enabled.",
      es: "TF_LOG habilita logs detallados en stderr con niveles TRACE, DEBUG, INFO, WARN, ERROR o JSON. TF_LOG_PATH persiste los logs en un archivo, pero TF_LOG (o TF_LOG_CORE / TF_LOG_PROVIDER) también debe estar definido para activar el logging.",
    },
    prompt: {
      en: "An engineer needs verbose diagnostic logs saved to a local file while troubleshooting a failing provider API call. Which TWO statements about Terraform logging environment variables are true?",
      es: "Una persona necesita guardar logs de diagnóstico detallados en un archivo local mientras depura una llamada fallida a la API de un provider. ¿Cuáles DOS afirmaciones sobre las variables de entorno de logging de Terraform son verdaderas?",
    },
    options: [
      {
        id: "a",
        text: {
          en: "Setting TF_LOG_PATH alone does not enable logging; TF_LOG (or TF_LOG_CORE / TF_LOG_PROVIDER) must also be set.",
          es: "Configurar únicamente TF_LOG_PATH no habilita el logging; también debe definirse TF_LOG (o TF_LOG_CORE / TF_LOG_PROVIDER).",
        },
      },
      {
        id: "b",
        text: {
          en: "TF_LOG_CORE and TF_LOG_PROVIDER allow controlling log verbosity independently for Terraform core and provider plugins.",
          es: "TF_LOG_CORE y TF_LOG_PROVIDER permiten controlar la verbosidad de logs por separado para el núcleo de Terraform y los plugins de provider.",
        },
      },
      {
        id: "c",
        text: {
          en: "Setting TF_LOG=ERROR produces the most verbose diagnostic output, including every provider RPC payload.",
          es: "Establecer TF_LOG=ERROR produce la salida de diagnóstico más detallada, incluyendo cada payload RPC del provider.",
        },
      },
      {
        id: "d",
        text: {
          en: "Terraform automatically writes verbose DEBUG logs to terraform.log on every terraform plan unless TF_LOG=OFF is set.",
          es: "Terraform escribe automáticamente logs DEBUG detallados en terraform.log en cada terraform plan salvo que se defina TF_LOG=OFF.",
        },
      },
    ],
    correctOptionIds: ["a", "b"],
    explanation: {
      en: "Options A and B are correct: `TF_LOG_PATH` specifies the file to append logs to, but logging stays disabled unless `TF_LOG` (or `TF_LOG_CORE` / `TF_LOG_PROVIDER`) is set, and `TF_LOG_CORE` / `TF_LOG_PROVIDER` isolate core vs. provider logs. Option C is incorrect because `TRACE` is the most verbose level while `ERROR` is the least verbose. Option D is incorrect because verbose logging is off by default and outputs to `stderr` unless `TF_LOG_PATH` is set.",
      es: "Las opciones A y B son correctas: `TF_LOG_PATH` indica el archivo donde añadir los logs, pero el logging permanece desactivado si no se establece `TF_LOG` (o `TF_LOG_CORE` / `TF_LOG_PROVIDER`), y `TF_LOG_CORE` / `TF_LOG_PROVIDER` permiten separar logs del core y de los providers. La opción C es incorrecta porque `TRACE` es el nivel más detallado y `ERROR` el menos detallado. La opción D es incorrecta porque el logging detallado está desactivado por defecto y escribe en `stderr` a menos que se configure `TF_LOG_PATH`.",
    },
  },

  // Domain 8: HCP Terraform
  {
    id: "TF004-D8-001",
    domainId: "hcp-terraform",
    objectiveId: "8c",
    type: "multiple-select",
    accessTier: "free",
    officialDocUrl:
      "https://developer.hashicorp.com/terraform/cloud-docs/workspaces/settings/run-triggers",
    officialDocTitle: "HCP Terraform Run Triggers",
    verifiedFact: {
      en: "HCP Terraform projects organize workspaces into ownership and permission boundaries (and can scope variable sets to all workspaces in a project), while runs queued by a run trigger do not auto-apply unless Auto-apply run triggers is explicitly enabled.",
      es: "Los projects de HCP Terraform organizan workspaces en límites de propiedad y permisos (y permiten aplicar variable sets a todos los workspaces de un project), mientras que los runs disparados por un run trigger no hacen auto-apply salvo que se habilite explícitamente Auto-apply run triggers.",
    },
    prompt: {
      en: "Which TWO statements accurately describe organizing and connecting workspaces in HCP Terraform?",
      es: "¿Cuáles DOS afirmaciones describen con precisión cómo organizar y conectar workspaces en HCP Terraform?",
    },
    options: [
      {
        id: "a",
        text: {
          en: "Projects group workspaces to establish ownership boundaries, team access controls, and project-scoped variable sets.",
          es: "Los projects agrupan workspaces para establecer límites de propiedad, controles de acceso por equipo y variable sets con alcance de project.",
        },
      },
      {
        id: "b",
        text: {
          en: "Runs queued in a downstream workspace by a run trigger do not auto-apply unless the separate Auto-apply run triggers setting is enabled.",
          es: "Los runs encolados en un workspace dependiente mediante un run trigger no se aplican automáticamente a menos que se habilite la opción independiente Auto-apply run triggers.",
        },
      },
      {
        id: "c",
        text: {
          en: "Moving a workspace from one HCP Terraform project to another automatically destroys and recreates its managed cloud resources.",
          es: "Mover un workspace de un project de HCP Terraform a otro destruye y recrea automáticamente los recursos cloud gestionados.",
        },
      },
      {
        id: "d",
        text: {
          en: "All workspaces within the same HCP Terraform project share a single merged state file.",
          es: "Todos los workspaces dentro de un mismo project de HCP Terraform comparten un único archivo de state fusionado.",
        },
      },
    ],
    correctOptionIds: ["a", "b"],
    explanation: {
      en: "Options A and B are correct: HCP Terraform projects organize workspaces under shared ownership, RBAC permissions, and project-scoped variable sets; and run triggers require the dedicated 'Auto-apply run triggers' setting (independent of the workspace's primary auto-apply toggle) to apply automatically. Option C is incorrect because moving a workspace between projects only changes governance/access scope and does not modify cloud infrastructure. Option D is incorrect because every HCP Terraform workspace maintains its own isolated state versions.",
      es: "Las opciones A y B son correctas: los projects de HCP Terraform organizan workspaces bajo límites de propiedad, permisos RBAC y variable sets a nivel de project; y los run triggers requieren la configuración dedicada 'Auto-apply run triggers' (independiente del auto-apply principal del workspace) para aplicarse automáticamente. La opción C es incorrecta porque mover un workspace entre projects solo afecta permisos y gobernanza, sin tocar la infraestructura cloud. La opción D es incorrecta porque cada workspace de HCP Terraform mantiene sus propias versiones de state aisladas.",
    },
  },
  {
    id: "TF004-D8-002",
    domainId: "hcp-terraform",
    objectiveId: "8d",
    type: "single-choice",
    accessTier: "free",
    officialDocUrl: "https://developer.hashicorp.com/terraform/language/backend",
    officialDocTitle: "Backend Block Configuration Overview",
    verifiedFact: {
      en: "Integrating a configuration with HCP Terraform uses a cloud block inside the top-level terraform block; a configuration with a cloud block cannot also declare a backend block.",
      es: "Integrar una configuración con HCP Terraform utiliza un bloque cloud dentro del bloque terraform de nivel superior; una configuración con bloque cloud no puede declarar además un bloque backend.",
    },
    prompt: {
      en: "An engineer adds the cloud block below to migrate a local configuration to HCP Terraform's CLI-driven workflow. Which rule applies to this configuration?",
      es: "Un ingeniero agrega el bloque cloud siguiente para migrar una configuración local al flujo CLI-driven de HCP Terraform. ¿Qué regla aplica a esta configuración?",
    },
    codeSnippet: `terraform {
  cloud {
    organization = "acme-platform"

    workspaces {
      name = "payments-prod"
    }
  }
}`,
    options: [
      {
        id: "a",
        text: {
          en: "The configuration must not include a backend block alongside the cloud block, because HCP Terraform manages state automatically.",
          es: "La configuración no debe incluir un bloque backend junto al bloque cloud, ya que HCP Terraform gestiona el state automáticamente.",
        },
      },
      {
        id: "b",
        text: {
          en: "You must also add a backend \"s3\" block inside the terraform block so HCP Terraform has a storage target for state files.",
          es: "También debes agregar un bloque backend \"s3\" dentro del bloque terraform para que HCP Terraform tenga un destino de almacenamiento para el state.",
        },
      },
      {
        id: "c",
        text: {
          en: "You can reference input variables such as var.org_name directly inside the cloud block's organization argument.",
          es: "Puedes referenciar variables de entrada como var.org_name directamente dentro del argumento organization del bloque cloud.",
        },
      },
      {
        id: "d",
        text: {
          en: "Using a cloud block disables running terraform plan and terraform apply from your local terminal.",
          es: "Usar un bloque cloud deshabilita ejecutar terraform plan y terraform apply desde tu terminal local.",
        },
      },
    ],
    correctOptionIds: ["a"],
    explanation: {
      en: "Option A is correct: `cloud` and `backend` blocks are mutually exclusive inside `terraform {}` because HCP Terraform handles remote state storage and locking automatically. Option B is incorrect because adding a `backend` block alongside `cloud` causes a configuration error. Option C is incorrect because the `cloud` block cannot reference named values like `var.*` (use environment variables such as `TF_CLOUD_ORGANIZATION` if parameterization is needed). Option D is incorrect because the CLI-driven remote run workflow specifically lets you run `terraform plan` and `terraform apply` from your local CLI while executing remotely on HCP Terraform.",
      es: "La opción A es correcta: los bloques `cloud` y `backend` son mutuamente excluyentes dentro de `terraform {}` porque HCP Terraform gestiona automáticamente el almacenamiento remoto y el bloqueo del state. La opción B es incorrecta porque declarar un bloque `backend` junto a `cloud` produce un error de configuración. La opción C es incorrecta porque el bloque `cloud` no puede referenciar valores con nombre como `var.*` (usa variables de entorno como `TF_CLOUD_ORGANIZATION` si necesitas parametrizarlo). La opción D es incorrecta porque el flujo CLI-driven permite justamente ejecutar `terraform plan` y `terraform apply` desde la CLI local ejecutando remotamente en HCP Terraform.",
    },
  },
];
