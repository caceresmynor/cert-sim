import type { ExamQuestion } from "../../../shared/trackSchema.ts";

export const DOMAIN_4_QUESTIONS: readonly ExamQuestion[] = [
  {
    id: "TF004-D4-001",
    examSet: 1,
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
    examSet: 1,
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
  {
    id: "TF004-D4-003",
    examSet: 1,
    domainId: "terraform-configuration",
    objectiveId: "4c",
    type: "single-choice",
    accessTier: "free",
    officialDocUrl: "https://developer.hashicorp.com/terraform/language/values/variables",
    officialDocTitle: "Use Input Variables",
    verifiedFact: {
      en: "Terraform loads input variable values in ascending precedence: default value, environment variables (TF_VAR_*), terraform.tfvars, terraform.tfvars.json, *.auto.tfvars in lexical order, and finally -var / -var-file CLI flags.",
      es: "Terraform carga los valores de variables de entrada en precedencia ascendente: valor default, variables de entorno (TF_VAR_*), terraform.tfvars, terraform.tfvars.json, *.auto.tfvars en orden léxico y finalmente las banderas CLI -var / -var-file.",
    },
    prompt: {
      en: "A root module defines `variable \"instance_type\" { default = \"t3.micro\" }`. You set `TF_VAR_instance_type=t3.small`, define `instance_type = \"t3.medium\"` in `terraform.tfvars`, and run `terraform apply -var=\"instance_type=t3.large\"`. Which value does Terraform use?",
      es: "Un módulo raíz define `variable \"instance_type\" { default = \"t3.micro\" }`. Configuras `TF_VAR_instance_type=t3.small`, defines `instance_type = \"t3.medium\"` en `terraform.tfvars` y ejecutas `terraform apply -var=\"instance_type=t3.large\"`. ¿Qué valor utiliza Terraform?",
    },
    options: [
      {
        id: "a",
        text: {
          en: "t3.large",
          es: "t3.large",
        },
      },
      {
        id: "b",
        text: {
          en: "t3.medium",
          es: "t3.medium",
        },
      },
      {
        id: "c",
        text: {
          en: "t3.small",
          es: "t3.small",
        },
      },
      {
        id: "d",
        text: {
          en: "t3.micro",
          es: "t3.micro",
        },
      },
    ],
    correctOptionIds: ["a"],
    explanation: {
      en: "Option A is correct: command-line `-var` and `-var-file` options have the highest variable precedence in Terraform CLI, overriding `*.auto.tfvars`, `terraform.tfvars`, `TF_VAR_*` environment variables, and the `default` argument. Options B, C, and D all have lower precedence than `-var`.",
      es: "La opción A es correcta: las opciones de línea de comandos `-var` y `-var-file` tienen la mayor precedencia en Terraform CLI, sobrescribiendo `*.auto.tfvars`, `terraform.tfvars`, variables de entorno `TF_VAR_*` y el argumento `default`. Las opciones B, C y D tienen menor precedencia que `-var`.",
    },
  },
  {
    id: "TF004-D4-004",
    examSet: 1,
    domainId: "terraform-configuration",
    objectiveId: "4f",
    type: "multiple-select",
    accessTier: "free",
    officialDocUrl:
      "https://developer.hashicorp.com/terraform/language/meta-arguments/lifecycle",
    officialDocTitle: "lifecycle Meta-Argument Reference",
    verifiedFact: {
      en: "Inside a resource lifecycle block, create_before_destroy provisions the replacement object before destroying the existing one, while prevent_destroy causes Terraform to reject any plan that would destroy the resource.",
      es: "Dentro del bloque lifecycle de un recurso, create_before_destroy aprovisiona el objeto de reemplazo antes de destruir el existente, mientras que prevent_destroy hace que Terraform rechace cualquier plan que intente destruir el recurso.",
    },
    prompt: {
      en: "Review the `lifecycle` block below. Which TWO statements accurately describe its effect during `terraform plan` and `terraform apply`?",
      es: "Revisa el bloque `lifecycle` siguiente. ¿Cuáles DOS afirmaciones describen con precisión su efecto durante `terraform plan` y `terraform apply`?",
    },
    codeSnippet: `resource "aws_launch_template" "app" {
  name_prefix   = "app-"
  image_id      = var.ami_id
  instance_type = "t3.medium"

  lifecycle {
    create_before_destroy = true
    ignore_changes        = [tags]
  }
}`,
    options: [
      {
        id: "a",
        text: {
          en: "When an immutable argument changes, Terraform creates the replacement launch template before destroying the old one.",
          es: "Cuando cambia un argumento inmutable, Terraform crea el launch template de reemplazo antes de destruir el anterior.",
        },
      },
      {
        id: "b",
        text: {
          en: "External or configuration changes to the `tags` attribute after creation are ignored in future plans.",
          es: "Los cambios externos o de configuración en el atributo `tags` después de la creación se ignoran en planes futuros.",
        },
      },
      {
        id: "c",
        text: {
          en: "Terraform blocks any `terraform destroy` command from ever deleting this resource.",
          es: "Terraform impide que cualquier comando `terraform destroy` elimine este recurso.",
        },
      },
      {
        id: "d",
        text: {
          en: "You can pass dynamic variable expressions such as `create_before_destroy = var.zero_downtime` inside the `lifecycle` block.",
          es: "Puedes pasar expresiones dinámicas de variables como `create_before_destroy = var.zero_downtime` dentro del bloque `lifecycle`.",
        },
      },
    ],
    correctOptionIds: ["a", "b"],
    explanation: {
      en: "Options A and B are correct: `create_before_destroy = true` reverses replacement ordering to create the new object before deleting the old one, and `ignore_changes = [tags]` tells Terraform not to plan updates when `tags` drift or change after creation. Option C is incorrect because blocking destruction requires `prevent_destroy = true`, which is not set here. Option D is incorrect because `lifecycle` meta-arguments only accept literal values, not variable expressions.",
      es: "Las opciones A y B son correctas: `create_before_destroy = true` invierte el orden de reemplazo para crear el nuevo objeto antes de eliminar el anterior, e `ignore_changes = [tags]` indica a Terraform que no planifique actualizaciones cuando `tags` cambie tras la creación. La opción C es incorrecta porque bloquear la destrucción requiere `prevent_destroy = true`, que no está declarado aquí. La opción D es incorrecta porque los argumentos del bloque `lifecycle` solo aceptan valores literales, no expresiones con variables.",
    },
  },
  {
    id: "TF004-D4-005",
    examSet: 1,
    domainId: "terraform-configuration",
    objectiveId: "4e",
    type: "single-choice",
    accessTier: "free",
    officialDocUrl:
      "https://developer.hashicorp.com/terraform/language/meta-arguments/for_each",
    officialDocTitle: "for_each Meta-Argument Reference",
    verifiedFact: {
      en: "Using for_each indexes resource instances by stable map keys or set strings rather than list positions, so removing one item destroys only that key's instance instead of recreating subsequent instances like count can.",
      es: "Usar for_each indexa las instancias de recursos por claves estables de mapa o cadenas de conjunto en lugar de posiciones de lista, de modo que eliminar un elemento destruye solo esa instancia sin recrear las siguientes como puede ocurrir con count.",
    },
    prompt: {
      en: "You provision three subnets from `[\"subnet-a\", \"subnet-b\", \"subnet-c\"]`. Why is `for_each = toset(var.subnets)` generally preferred over `count = length(var.subnets)` when items may be removed from the middle of the collection?",
      es: "Aprovisionas tres subredes desde `[\"subnet-a\", \"subnet-b\", \"subnet-c\"]`. ¿Por qué suele preferirse `for_each = toset(var.subnets)` frente a `count = length(var.subnets)` cuando pueden eliminarse elementos intermedios de la colección?",
    },
    options: [
      {
        id: "a",
        text: {
          en: "Instances are addressed by their stable string key, so removing \"subnet-b\" destroys only that instance without shifting indexes and recreating \"subnet-c\".",
          es: "Las instancias se direccionan por su clave estable de texto, por lo que eliminar \"subnet-b\" destruye solo esa instancia sin desplazar índices ni recrear \"subnet-c\".",
        },
      },
      {
        id: "b",
        text: {
          en: "for_each allows combining both count and for_each inside the same resource block for nested loops.",
          es: "for_each permite combinar tanto count como for_each dentro del mismo bloque resource para bucles anidados.",
        },
      },
      {
        id: "c",
        text: {
          en: "for_each automatically accepts any ordered list of strings without needing toset() or a map.",
          es: "for_each acepta automáticamente cualquier lista ordenada de cadenas sin necesidad de toset() ni de un mapa.",
        },
      },
      {
        id: "d",
        text: {
          en: "Resources created with for_each are never stored in Terraform state.",
          es: "Los recursos creados con for_each nunca se almacenan en el state de Terraform.",
        },
      },
    ],
    correctOptionIds: ["a"],
    explanation: {
      en: "Option A is correct: `count` indexes resources by integer position (`[0]`, `[1]`, `[2]`), so deleting the middle item shifts `[2]` to `[1]` and can force unnecessary replacement; `for_each` addresses instances by key (`[\"subnet-b\"]`) so other instances stay untouched. Option B is incorrect because `count` and `for_each` are mutually exclusive on the same block. Option C is incorrect because `for_each` requires a map or a set of strings (`toset(...)`), not a plain list. Option D is incorrect because all managed resource instances are tracked in state.",
      es: "La opción A es correcta: `count` indexa los recursos por posición numérica (`[0]`, `[1]`, `[2]`), de modo que eliminar el elemento central desplaza `[2]` a `[1]` y puede forzar reemplazos innecesarios; `for_each` direcciona cada instancia por su clave (`[\"subnet-b\"]`) sin afectar a las demás. La opción B es incorrecta porque `count` y `for_each` son mutuamente excluyentes en un mismo bloque. La opción C es incorrecta porque `for_each` exige un mapa o un conjunto de cadenas (`toset(...)`), no una lista simple. La opción D es incorrecta porque todas las instancias de recursos gestionados se registran en el state.",
    },
  },
  {
    id: "TF004-D4-006",
    examSet: 1,
    domainId: "terraform-configuration",
    objectiveId: "4a",
    type: "single-choice",
    accessTier: "free",
    officialDocUrl: "https://developer.hashicorp.com/terraform/language/data-sources",
    officialDocTitle: "Query Data from External Sources",
    verifiedFact: {
      en: "A data block performs a read-only query against a provider to fetch information about existing external objects without creating, modifying, or destroying them, whereas a resource block manages an object's full lifecycle.",
      es: "Un bloque data realiza una consulta de solo lectura a través de un provider para obtener información de objetos externos existentes sin crearlos, modificarlos ni destruirlos, mientras que un bloque resource gestiona el ciclo de vida completo de un objeto.",
    },
    prompt: {
      en: "Your team wants to look up the latest approved Amazon Linux AMI ID maintained by the platform security team without creating or deleting any AMIs. Which HCL block type should you use?",
      es: "Tu equipo quiere consultar el ID de la última AMI aprobada de Amazon Linux mantenida por el equipo de seguridad sin crear ni eliminar ninguna AMI. ¿Qué tipo de bloque HCL debes usar?",
    },
    codeSnippet: `data "aws_ami" "approved_linux" {
  most_recent = true
  owners      = ["123456789012"]

  filter {
    name   = "name"
    values = ["platform-al2023-*"]
  }
}`,
    options: [
      {
        id: "a",
        text: {
          en: "A `data` block (`data \"aws_ami\" \"approved_linux\"`), because data sources read external information without managing the object's lifecycle.",
          es: "Un bloque `data` (`data \"aws_ami\" \"approved_linux\"`), porque los data sources leen información externa sin gestionar el ciclo de vida del objeto.",
        },
      },
      {
        id: "b",
        text: {
          en: "A `resource` block (`resource \"aws_ami\" \"approved_linux\"`), because only resource blocks can be referenced by `aws_instance`.",
          es: "Un bloque `resource` (`resource \"aws_ami\" \"approved_linux\"`), porque solo los bloques resource pueden ser referenciados por `aws_instance`.",
        },
      },
      {
        id: "c",
        text: {
          en: "An `output` block, because outputs query cloud APIs before resources are created.",
          es: "Un bloque `output`, porque los outputs consultan APIs cloud antes de crear los recursos.",
        },
      },
      {
        id: "d",
        text: {
          en: "A `locals` block, because local values automatically make provider API calls.",
          es: "Un bloque `locals`, porque los valores locales ejecutan automáticamente llamadas a la API del provider.",
        },
      },
    ],
    correctOptionIds: ["a"],
    explanation: {
      en: "Option A is correct: `data` blocks perform read-only queries via providers (referenced as `data.aws_ami.approved_linux.id`) and never create, update, or destroy the queried object. Option B is incorrect because `resource` blocks manage full CRUD lifecycle and `aws_instance` can freely reference `data.*` attributes. Option C is incorrect because `output` blocks expose values rather than querying providers. Option D is incorrect because `locals` compute pure HCL expressions without making external API calls.",
      es: "La opción A es correcta: los bloques `data` realizan consultas de solo lectura mediante providers (referenciadas como `data.aws_ami.approved_linux.id`) y nunca crean, modifican ni destruyen el objeto consultado. La opción B es incorrecta porque los bloques `resource` gestionan el ciclo de vida completo y `aws_instance` puede referenciar atributos `data.*` sin problema. La opción C es incorrecta porque los bloques `output` exponen valores y no consultan providers. La opción D es incorrecta porque `locals` evalúa expresiones HCL puras sin llamar APIs externas.",
    },
  },
  {
    id: "TF004-D4-007",
    examSet: 1,
    domainId: "terraform-configuration",
    objectiveId: "4d",
    type: "single-choice",
    accessTier: "free",
    officialDocUrl:
      "https://developer.hashicorp.com/terraform/language/expressions/types",
    officialDocTitle: "Types and Values",
    verifiedFact: {
      en: "In Terraform's type system, collection types (list, map, set) require all elements to share a single uniform type, whereas structural types (object, tuple) allow elements or attributes of different types.",
      es: "En el sistema de tipos de Terraform, los tipos de colección (list, map, set) exigen que todos los elementos compartan un único tipo uniforme, mientras que los tipos estructurales (object, tuple) permiten elementos o atributos de distintos tipos.",
    },
    prompt: {
      en: "You need an input variable that accepts a single server configuration containing a `name` (string), `port` (number), and `tls_enabled` (bool). Which type constraint should you declare?",
      es: "Necesitas una variable de entrada que acepte una única configuración de servidor con `name` (string), `port` (number) y `tls_enabled` (bool). ¿Qué restricción de tipo debes declarar?",
    },
    options: [
      {
        id: "a",
        text: {
          en: "`object({ name = string, port = number, tls_enabled = bool })`",
          es: "`object({ name = string, port = number, tls_enabled = bool })`",
        },
      },
      {
        id: "b",
        text: {
          en: "`map(string)`",
          es: "`map(string)`",
        },
      },
      {
        id: "c",
        text: {
          en: "`set(string)`",
          es: "`set(string)`",
        },
      },
      {
        id: "d",
        text: {
          en: "`list(bool)`",
          es: "`list(bool)`",
        },
      },
    ],
    correctOptionIds: ["a"],
    explanation: {
      en: "Option A is correct: `object(...)` is a structural type that defines named attributes, each with its own distinct type (`string`, `number`, `bool`). Options B, C, and D are incorrect because `map`, `set`, and `list` are homogeneous collection types that require every element to have the same type.",
      es: "La opción A es correcta: `object(...)` es un tipo estructural que define atributos con nombre, cada uno con su propio tipo distinto (`string`, `number`, `bool`). Las opciones B, C y D son incorrectas porque `map`, `set` y `list` son tipos de colección homogéneos que exigen que todos los elementos compartan el mismo tipo.",
    },
  },
  {
    id: "TF004-D4-008",
    examSet: 1,
    domainId: "terraform-configuration",
    objectiveId: "4g",
    type: "single-choice",
    accessTier: "free",
    officialDocUrl: "https://developer.hashicorp.com/terraform/language/values/variables",
    officialDocTitle: "Use Input Variables — Custom Validation Rules",
    verifiedFact: {
      en: "A validation block inside a variable declaration evaluates a condition expression and halts Terraform with an error showing error_message if the condition returns false.",
      es: "Un bloque validation dentro de la declaración de una variable evalúa una expresión condition y detiene Terraform con un error mostrando error_message si la condición devuelve falso.",
    },
    prompt: {
      en: "You want Terraform to immediately fail `terraform plan` with a clear error message if a caller passes an `environment` input variable value other than `dev`, `staging`, or `prod`. Which mechanism is designed for this?",
      es: "Quieres que Terraform falle inmediatamente `terraform plan` con un mensaje de error claro si alguien pasa un valor en la variable `environment` distinto de `dev`, `staging` o `prod`. ¿Qué mecanismo está diseñado para esto?",
    },
    codeSnippet: `variable "environment" {
  type = string

  validation {
    condition     = contains(["dev", "staging", "prod"], var.environment)
    error_message = "environment must be one of: dev, staging, or prod."
  }
}`,
    options: [
      {
        id: "a",
        text: {
          en: "A `validation` block inside the `variable` block, as shown above, which halts execution with an error when `condition` is false.",
          es: "Un bloque `validation` dentro del bloque `variable`, como se muestra arriba, que detiene la ejecución con un error cuando `condition` es falso.",
        },
      },
      {
        id: "b",
        text: {
          en: "A `check` block, because `check` blocks always fail the plan with a blocking error before any resource is evaluated.",
          es: "Un bloque `check`, porque los bloques `check` siempre fallan el plan con un error bloqueante antes de evaluar cualquier recurso.",
        },
      },
      {
        id: "c",
        text: {
          en: "Setting `sensitive = true` on the variable block, which restricts values to an allowlist.",
          es: "Configurar `sensitive = true` en el bloque variable, lo cual restringe los valores a una lista permitida.",
        },
      },
      {
        id: "d",
        text: {
          en: "Running `terraform fmt -check`, which validates variable runtime values against custom rules.",
          es: "Ejecutar `terraform fmt -check`, que valida valores de variables en tiempo de ejecución contra reglas personalizadas.",
        },
      },
    ],
    correctOptionIds: ["a"],
    explanation: {
      en: "Option A is correct: a `validation` block inside a `variable` declaration validates the input early and produces a blocking error with `error_message` whenever `condition` evaluates to false. Option B is incorrect because `check` blocks run at the end of plan/apply and emit non-blocking warnings. Option C is incorrect because `sensitive = true` only redacts CLI output. Option D is incorrect because `terraform fmt` checks syntax formatting, not runtime input variable values.",
      es: "La opción A es correcta: un bloque `validation` dentro de una declaración `variable` valida la entrada de forma temprana y produce un error bloqueante con `error_message` cuando `condition` resulta falso. La opción B es incorrecta porque los bloques `check` se ejecutan al final de plan/apply y emiten advertencias no bloqueantes. La opción C es incorrecta porque `sensitive = true` solo oculta la salida en CLI. La opción D es incorrecta porque `terraform fmt` revisa formato de estilo y no valores de variables.",
    },
  },
];
