import type { ExamQuestion } from "../../../shared/trackSchema.ts";

export const DOMAIN_5_QUESTIONS: readonly ExamQuestion[] = [
  {
    id: "TF004-D5-001",
    examSet: 1,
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
    examSet: 1,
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
      en: "The correct answer is False. The dependency lock file (`.terraform.lock.hcl`) tracks only provider dependencies. For remote registry modules, Terraform always selects the newest version matching the `version` constraint in the `module` block during initialization, so you should specify an exact or tightly constrained `version` argument to keep module versions deterministic. True is incorrect because modules are never locked in `.terraform.lock.hcl`.",
      es: "La respuesta correcta es Falso: el dependency lock file (`.terraform.lock.hcl`) únicamente rastrea dependencias de providers. Para módulos remotos del registry, Terraform selecciona siempre la versión más reciente que cumpla la restricción `version` del bloque `module` al inicializar, por lo que conviene fijar una restricción `version` exacta o acotada. La afirmación es falsa porque los módulos nunca se bloquean en `.terraform.lock.hcl`.",
    },
  },
  {
    id: "TF004-D5-003",
    examSet: 1,
    domainId: "terraform-modules",
    objectiveId: "5a",
    type: "multiple-select",
    accessTier: "free",
    officialDocUrl: "https://developer.hashicorp.com/terraform/language/block/module",
    officialDocTitle: "module Block Reference",
    verifiedFact: {
      en: "The module block source argument supports local paths (starting with ./ or ../), public and private Terraform Registry addresses, Git repositories (with optional ?ref= version pinning), HTTP URLs, S3 buckets, and GCS buckets.",
      es: "El argumento source del bloque module admite rutas locales (que comienzan con ./ o ../), direcciones del Terraform Registry público o privado, repositorios Git (con fijación opcional mediante ?ref=), URLs HTTP y buckets de S3 o GCS.",
    },
    prompt: {
      en: "Which TWO `source` values are valid for a `module` block in Terraform?",
      es: "¿Cuáles DOS valores de `source` son válidos para un bloque `module` en Terraform?",
    },
    options: [
      {
        id: "a",
        text: {
          en: "source = \"./modules/vpc\"",
          es: "source = \"./modules/vpc\"",
        },
      },
      {
        id: "b",
        text: {
          en: "source = \"git::https://example.com/infra/vpc.git?ref=v1.4.0\"",
          es: "source = \"git::https://example.com/infra/vpc.git?ref=v1.4.0\"",
        },
      },
      {
        id: "c",
        text: {
          en: "source = \"modules/vpc\" (without a leading ./ or ../)",
          es: "source = \"modules/vpc\" (sin prefijo ./ ni ../)",
        },
      },
      {
        id: "d",
        text: {
          en: "source = \"terraform-aws-modules/vpc/aws\" with version = \"~> 5.0\" when using a local path",
          es: "source = \"./modules/vpc\" combinando un argumento version = \"~> 5.0\" para una ruta local",
        },
      },
    ],
    correctOptionIds: ["a", "b"],
    explanation: {
      en: "Options A and B are correct: local module paths must start with `./` or `../`, and Git module sources support `git::https://...` with `?ref=` to pin a branch, tag, or commit. Option C is incorrect because a path without `./` or `../` is interpreted as a registry address rather than a local directory. Option D is incorrect because the `version` argument in a `module` block is only supported for Terraform Registry modules, not local paths.",
      es: "Las opciones A y B son correctas: las rutas locales de módulos deben iniciar con `./` o `../`, y los orígenes Git admiten `git::https://...` con `?ref=` para fijar una rama, etiqueta o commit. La opción C es incorrecta porque una ruta sin `./` ni `../` se interpreta como dirección de registry y no como directorio local. La opción D es incorrecta porque el argumento `version` en un bloque `module` solo es válido para módulos de un Terraform Registry, no para rutas locales.",
    },
  },
  {
    id: "TF004-D5-004",
    examSet: 1,
    domainId: "terraform-modules",
    objectiveId: "5c",
    type: "single-choice",
    accessTier: "free",
    officialDocUrl:
      "https://developer.hashicorp.com/terraform/language/modules/configuration",
    officialDocTitle: "Use Modules in Your Configuration",
    verifiedFact: {
      en: "After adding a new module block or changing a module's source or version argument, you must run terraform init (or terraform get) so Terraform downloads and installs the module into .terraform/modules/.",
      es: "Después de agregar un nuevo bloque module o cambiar el argumento source o version de un módulo, debes ejecutar terraform init (o terraform get) para que Terraform descargue e instale el módulo en .terraform/modules/.",
    },
    prompt: {
      en: "You add a new `module \"rds\"` block referencing a Terraform Registry module to `main.tf` and immediately run `terraform plan`. What happens?",
      es: "Agregas un nuevo bloque `module \"rds\"` que referencia un módulo del Terraform Registry en `main.tf` y ejecutas inmediatamente `terraform plan`. ¿Qué sucede?",
    },
    options: [
      {
        id: "a",
        text: {
          en: "Terraform reports an error stating that the module is not installed and instructs you to run terraform init.",
          es: "Terraform devuelve un error indicando que el módulo no está instalado y solicita ejecutar terraform init.",
        },
      },
      {
        id: "b",
        text: {
          en: "terraform plan silently downloads the new registry module and proceeds to generate the execution plan.",
          es: "terraform plan descarga silenciosamente el nuevo módulo del registry y continúa generando el plan de ejecución.",
        },
      },
      {
        id: "c",
        text: {
          en: "Terraform skips the new module block during plan until it is registered in terraform.tfvars.",
          es: "Terraform omite el nuevo bloque module durante el plan hasta que se registre en terraform.tfvars.",
        },
      },
      {
        id: "d",
        text: {
          en: "Terraform automatically applies the module with default variable values.",
          es: "Terraform aplica automáticamente el módulo usando los valores default de sus variables.",
        },
      },
    ],
    correctOptionIds: ["a"],
    explanation: {
      en: "Option A is correct: `terraform plan` does not install newly added modules; you must run `terraform init` (or `terraform get`) to download and register the module in `.terraform/modules/`. Option B is incorrect because module installation is an initialization step, not part of `plan`. Option C is incorrect because `.tfvars` files only pass input variable values. Option D is incorrect because `plan` never applies infrastructure changes.",
      es: "La opción A es correcta: `terraform plan` no instala módulos recién agregados; debes ejecutar `terraform init` (o `terraform get`) para descargar y registrar el módulo en `.terraform/modules/`. La opción B es incorrecta porque la instalación de módulos pertenece a la inicialización, no a `plan`. La opción C es incorrecta porque los archivos `.tfvars` solo asignan variables de entrada. La opción D es incorrecta porque `plan` nunca aplica cambios en la infraestructura.",
    },
  },
  {
    id: "TF004-D5-005",
    examSet: 1,
    domainId: "terraform-modules",
    objectiveId: "5d",
    type: "single-choice",
    accessTier: "free",
    officialDocUrl:
      "https://developer.hashicorp.com/terraform/language/modules/develop/composition",
    officialDocTitle: "Module Composition",
    verifiedFact: {
      en: "In Terraform module composition, child modules inherit default provider configurations from their parent module, and HashiCorp recommends keeping module trees relatively flat by passing outputs between sibling modules instead of deeply nesting modules.",
      es: "En la composición de módulos de Terraform, los módulos hijo heredan las configuraciones de provider por defecto del módulo padre, y HashiCorp recomienda mantener árboles planos pasando outputs entre módulos hermanos en lugar de anidar profundamente.",
    },
    prompt: {
      en: "According to HashiCorp's module composition best practices, how should you pass a VPC ID created by `module.network` to `module.compute`?",
      es: "De acuerdo con las buenas prácticas de composición de módulos de HashiCorp, ¿cómo debes pasar el VPC ID creado por `module.network` a `module.compute`?",
    },
    codeSnippet: `module "network" {
  source = "./modules/network"
}

module "compute" {
  source = "./modules/compute"
  vpc_id = module.network.vpc_id
}`,
    options: [
      {
        id: "a",
        text: {
          en: "Keep both modules at the root level and pass `module.network.vpc_id` as an input variable to `module.compute`.",
          es: "Mantener ambos módulos en el nivel raíz y pasar `module.network.vpc_id` como variable de entrada a `module.compute`.",
        },
      },
      {
        id: "b",
        text: {
          en: "Declare a separate `provider \"aws\"` block inside every child module so each module authenticates independently.",
          es: "Declarar un bloque `provider \"aws\"` independiente dentro de cada módulo hijo para que cada uno se autentique por separado.",
        },
      },
      {
        id: "c",
        text: {
          en: "Nest `module.compute` inside `module.network` inside `module.security` so all state is tightly coupled.",
          es: "Anidar `module.compute` dentro de `module.network` y este dentro de `module.security` para acoplar todo el state.",
        },
      },
      {
        id: "d",
        text: {
          en: "Have `module.compute` read `terraform.tfstate` directly from disk using the `file()` function.",
          es: "Hacer que `module.compute` lea `terraform.tfstate` directamente desde disco usando la función `file()`.",
        },
      },
    ],
    correctOptionIds: ["a"],
    explanation: {
      en: "Option A is correct: flat module composition passes outputs from one child module (`module.network.vpc_id`) as inputs to another (`module.compute`), creating a clean implicit dependency without deep nesting. Option B is incorrect because HashiCorp strongly advises against declaring `provider` blocks inside reusable child modules. Option C is an anti-pattern that makes modules rigid and hard to reuse. Option D is incorrect because configurations should never parse raw `terraform.tfstate` files with `file()`.",
      es: "La opción A es correcta: la composición plana de módulos pasa outputs de un módulo hijo (`module.network.vpc_id`) como entradas de otro (`module.compute`), creando una dependencia implícita limpia sin anidamiento profundo. La opción B es incorrecta porque HashiCorp desaconseja declarar bloques `provider` dentro de módulos hijo reutilizables. La opción C es un antipatrón que vuelve rígidos y difíciles de reutilizar los módulos. La opción D es incorrecta porque nunca se debe leer `terraform.tfstate` directamente con `file()`.",
    },
  },
  {
    id: "TF004-D5-006",
    examSet: 1,
    domainId: "terraform-modules",
    objectiveId: "5b",
    type: "single-choice",
    accessTier: "free",
    officialDocUrl:
      "https://developer.hashicorp.com/terraform/language/modules/develop/providers",
    officialDocTitle: "Providers Within Modules",
    verifiedFact: {
      en: "Child modules inherit only default (unaliased) provider configurations automatically; to pass an aliased provider to a child module, the parent uses the providers meta-argument in the module block and the child declares configuration_aliases in required_providers.",
      es: "Los módulos hijo heredan automáticamente solo las configuraciones de provider por defecto (sin alias); para pasar un provider con alias a un módulo hijo, el padre usa el meta-argumento providers en el bloque module y el hijo declara configuration_aliases en required_providers.",
    },
    prompt: {
      en: "Your root module defines an aliased provider `aws.dr` for a disaster-recovery region. How should you pass `aws.dr` into a reusable child module `module \"replica\"`?",
      es: "Tu módulo raíz define un provider con alias `aws.dr` para una región de recuperación ante desastres. ¿Cómo debes pasar `aws.dr` a un módulo hijo reutilizable `module \"replica\"`?",
    },
    codeSnippet: `module "replica" {
  source = "./modules/s3-replica"

  providers = {
    aws = aws.dr
  }
}`,
    options: [
      {
        id: "a",
        text: {
          en: "Pass the aliased provider explicitly through the `providers` meta-argument in the `module` block (as shown above).",
          es: "Pasar explícitamente el provider con alias mediante el meta-argumento `providers` en el bloque `module` (como se muestra arriba).",
        },
      },
      {
        id: "b",
        text: {
          en: "Do nothing, because child modules automatically inherit all aliased provider configurations from the root module.",
          es: "No hacer nada, porque los módulos hijo heredan automáticamente todas las configuraciones de providers con alias del módulo raíz.",
        },
      },
      {
        id: "c",
        text: {
          en: "Pass `provider_alias = \"aws.dr\"` as a normal string input variable to the child module.",
          es: "Pasar `provider_alias = \"aws.dr\"` como una variable de entrada de tipo string al módulo hijo.",
        },
      },
      {
        id: "d",
        text: {
          en: "Duplicate the `backend` block inside the child module directory.",
          es: "Duplicar el bloque `backend` dentro del directorio del módulo hijo.",
        },
      },
    ],
    correctOptionIds: ["a"],
    explanation: {
      en: "Option A is correct: aliased providers are never inherited implicitly by child modules; the calling module must map them using the `providers = { ... }` meta-argument (and if a child module needs multiple configurations of the same provider, it declares `configuration_aliases`). Option B is incorrect because only default (unaliased) providers are inherited automatically. Option C is incorrect because provider configurations cannot be passed as string input variables. Option D is incorrect because `backend` blocks are only allowed in the root module.",
      es: "La opción A es correcta: los providers con alias nunca se heredan implícitamente en módulos hijo; el módulo llamador debe mapearlos mediante el meta-argumento `providers = { ... }` (y si el módulo hijo necesita varias configuraciones del mismo provider, declara `configuration_aliases`). La opción B es incorrecta porque solo los providers por defecto sin alias se heredan automáticamente. La opción C es incorrecta porque las configuraciones de provider no pueden pasarse como variables string. La opción D es incorrecta porque los bloques `backend` solo se permiten en el módulo raíz.",
    },
  },
  {
    id: "TF004-D5-007",
    examSet: 1,
    domainId: "terraform-modules",
    objectiveId: "5a",
    type: "true-false",
    accessTier: "free",
    officialDocUrl: "https://developer.hashicorp.com/terraform/language/modules",
    officialDocTitle: "Modules Overview",
    verifiedFact: {
      en: "Every Terraform configuration has at least one module, known as the root module, which consists of the .tf files defined in the main working directory.",
      es: "Toda configuración de Terraform tiene al menos un módulo, conocido como el módulo raíz, compuesto por los archivos .tf definidos en el directorio de trabajo principal.",
    },
    prompt: {
      en: "Even if a Terraform project contains zero `module` blocks, the `.tf` files in the main working directory still form a module known as the root module.",
      es: "Incluso si un proyecto de Terraform no contiene ningún bloque `module`, los archivos `.tf` en el directorio de trabajo principal igualmente forman un módulo conocido como el módulo raíz.",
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
    correctOptionIds: ["true"],
    explanation: {
      en: "The correct answer is True. In Terraform, every configuration has at least one module—the root module—consisting of the `.tf` files in the main working directory. Any modules called via `module` blocks are child modules. False is incorrect because the root module exists regardless of whether child modules are called.",
      es: "La respuesta correcta es Verdadero: en Terraform toda configuración posee al menos un módulo —el módulo raíz— formado por los archivos `.tf` del directorio de trabajo principal. Los módulos invocados con bloques `module` son módulos hijo. La afirmación no es falsa porque el módulo raíz siempre existe aunque no se invoquen módulos hijo.",
    },
  },
];
