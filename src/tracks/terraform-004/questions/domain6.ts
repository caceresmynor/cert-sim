import type { ExamQuestion } from "../../../shared/trackSchema.ts";

export const DOMAIN_6_QUESTIONS: readonly ExamQuestion[] = [
  {
    id: "TF004-D6-001",
    examSet: 1,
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
    examSet: 1,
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
  {
    id: "TF004-D6-003",
    examSet: 1,
    domainId: "state-management",
    objectiveId: "6c",
    type: "multiple-select",
    accessTier: "free",
    officialDocUrl: "https://developer.hashicorp.com/terraform/language/backend",
    officialDocTitle: "Backend Block Configuration Overview",
    verifiedFact: {
      en: "A Terraform configuration can contain at most one backend block inside the top-level terraform block, and a backend block cannot reference named values such as input variables, locals, or data sources.",
      es: "Una configuración de Terraform puede contener como máximo un bloque backend dentro del bloque terraform de nivel superior, y un bloque backend no puede referenciar valores con nombre como variables de entrada, locals o data sources.",
    },
    prompt: {
      en: "Which TWO rules apply when configuring a `backend` block in Terraform?",
      es: "¿Cuáles DOS reglas aplican al configurar un bloque `backend` en Terraform?",
    },
    options: [
      {
        id: "a",
        text: {
          en: "A configuration can declare only one backend block, and it cannot reference input variables (`var.*`) or local values (`local.*`).",
          es: "Una configuración solo puede declarar un bloque backend y no puede referenciar variables de entrada (`var.*`) ni valores locales (`local.*`).",
        },
      },
      {
        id: "b",
        text: {
          en: "After adding or changing a backend block, you must run `terraform init` to initialize or migrate state.",
          es: "Después de agregar o modificar un bloque backend, debes ejecutar `terraform init` para inicializar o migrar el state.",
        },
      },
      {
        id: "c",
        text: {
          en: "You should hardcode backend storage credentials directly in the backend block so Terraform does not cache them locally.",
          es: "Debes escribir las credenciales del backend directamente en el bloque backend para que Terraform no las guarde en caché local.",
        },
      },
      {
        id: "d",
        text: {
          en: "You can declare both a `backend \"s3\"` block and a `cloud` block together for dual active-active state storage.",
          es: "Puedes declarar un bloque `backend \"s3\"` junto con un bloque `cloud` para almacenamiento activo-activo dual del state.",
        },
      },
    ],
    correctOptionIds: ["a", "b"],
    explanation: {
      en: "Options A and B are correct: Terraform evaluates backend configuration during initialization before variables or locals exist, allows only a single `backend` block, and requires `terraform init` to initialize or migrate state whenever backend settings change. Option C is incorrect because HashiCorp warns against hardcoding credentials in backend blocks (or `-backend-config`), as Terraform writes backend config in plaintext to `.terraform/terraform.tfstate` and plan files. Option D is incorrect because `cloud` and `backend` blocks are mutually exclusive.",
      es: "Las opciones A y B son correctas: Terraform evalúa el backend durante la inicialización antes de que existan variables o locals, permite solo un bloque `backend` y requiere `terraform init` para inicializar o migrar el state tras cambiar su configuración. La opción C es incorrecta porque HashiCorp advierte contra incluir credenciales en el bloque backend (o en `-backend-config`), ya que se guardan en texto plano en `.terraform/terraform.tfstate` y en archivos de plan. La opción D es incorrecta porque `cloud` y `backend` son mutuamente excluyentes.",
    },
  },
  {
    id: "TF004-D6-004",
    examSet: 1,
    domainId: "state-management",
    objectiveId: "6d",
    type: "single-choice",
    accessTier: "free",
    officialDocUrl: "https://developer.hashicorp.com/terraform/language/block/moved",
    officialDocTitle: "moved Block Reference",
    verifiedFact: {
      en: "A moved block records a resource or module address refactoring in HCL so Terraform updates the address in state during plan/apply instead of destroying the old resource and creating a new one.",
      es: "Un bloque moved registra en HCL una refactorización de dirección de recurso o módulo para que Terraform actualice la dirección en el state durante plan/apply en lugar de destruir el recurso anterior y crear uno nuevo.",
    },
    prompt: {
      en: "You rename `resource \"aws_instance\" \"app\"` to `resource \"aws_instance\" \"api\"` and want Terraform to update the state address during the next `terraform apply` without destroying the running EC2 instance. Which block should you add?",
      es: "Renombras `resource \"aws_instance\" \"app\"` a `resource \"aws_instance\" \"api\"` y quieres que Terraform actualice la dirección en el state en el próximo `terraform apply` sin destruir la instancia EC2 en ejecución. ¿Qué bloque debes agregar?",
    },
    codeSnippet: `moved {
  from = aws_instance.app
  to   = aws_instance.api
}`,
    options: [
      {
        id: "a",
        text: {
          en: "A `moved` block mapping `from = aws_instance.app` to `to = aws_instance.api`, as shown above.",
          es: "Un bloque `moved` que mapee `from = aws_instance.app` hacia `to = aws_instance.api`, como se muestra arriba.",
        },
      },
      {
        id: "b",
        text: {
          en: "A `removed` block with `lifecycle { destroy = true }` pointing to `aws_instance.app`.",
          es: "Un bloque `removed` con `lifecycle { destroy = true }` apuntando a `aws_instance.app`.",
        },
      },
      {
        id: "c",
        text: {
          en: "A `check` block asserting that `aws_instance.api.id == aws_instance.app.id`.",
          es: "Un bloque `check` afirmando que `aws_instance.api.id == aws_instance.app.id`.",
        },
      },
      {
        id: "d",
        text: {
          en: "No block is needed because Terraform automatically matches renamed resource labels by cloud tags.",
          es: "No hace falta ningún bloque porque Terraform empareja automáticamente etiquetas de recursos renombrados mediante tags de la nube.",
        },
      },
    ],
    correctOptionIds: ["a"],
    explanation: {
      en: "Option A is correct: the declarative `moved` block tells Terraform to relocate the existing state entry from `aws_instance.app` to `aws_instance.api` without touching the underlying EC2 instance. Option B is incorrect because `removed` with `destroy = true` destroys the real instance. Option C is incorrect because `check` blocks perform non-blocking assertions and never refactor state. Option D is incorrect because without a `moved` block (or `terraform state mv`), renaming a resource label causes Terraform to plan a destroy and recreate.",
      es: "La opción A es correcta: el bloque declarativo `moved` indica a Terraform que reubique la entrada existente en el state desde `aws_instance.app` hacia `aws_instance.api` sin tocar la instancia EC2 real. La opción B es incorrecta porque `removed` con `destroy = true` destruye la instancia real. La opción C es incorrecta porque los bloques `check` ejecutan aserciones no bloqueantes y no refactorizan el state. La opción D es incorrecta porque sin un bloque `moved` (o `terraform state mv`), renombrar la etiqueta provoca que Terraform planifique destruir y recrear el recurso.",
    },
  },
  {
    id: "TF004-D6-005",
    examSet: 1,
    domainId: "state-management",
    objectiveId: "6d",
    type: "single-choice",
    accessTier: "free",
    officialDocUrl: "https://developer.hashicorp.com/terraform/cli/commands/refresh",
    officialDocTitle: "Command: terraform refresh & -refresh-only",
    verifiedFact: {
      en: "HashiCorp recommends using terraform plan -refresh-only and terraform apply -refresh-only instead of the deprecated terraform refresh command so operators can review detected drift before updating state.",
      es: "HashiCorp recomienda usar terraform plan -refresh-only y terraform apply -refresh-only en lugar del comando obsoleto terraform refresh para revisar el drift detectado antes de actualizar el state.",
    },
    prompt: {
      en: "An operator modified a firewall rule manually in the cloud console, causing resource drift. You want to inspect the external change and reconcile Terraform state to match real-world infrastructure without modifying any remote objects. Which command should you use?",
      es: "Un operador modificó manualmente una regla de firewall en la consola cloud, causando drift. Quieres inspeccionar el cambio externo y sincronizar el state de Terraform con la infraestructura real sin modificar ningún objeto remoto. ¿Qué comando debes usar?",
    },
    options: [
      {
        id: "a",
        text: {
          en: "terraform apply -refresh-only",
          es: "terraform apply -refresh-only",
        },
      },
      {
        id: "b",
        text: {
          en: "terraform apply -replace",
          es: "terraform apply -replace",
        },
      },
      {
        id: "c",
        text: {
          en: "terraform validate -refresh",
          es: "terraform validate -refresh",
        },
      },
      {
        id: "d",
        text: {
          en: "terraform init -reconfigure",
          es: "terraform init -reconfigure",
        },
      },
    ],
    correctOptionIds: ["a"],
    explanation: {
      en: "Option A is correct: `terraform apply -refresh-only` generates a reviewable refresh-only plan showing changes made outside Terraform and, once approved, updates only the state file without modifying remote objects. Option B is incorrect because `-replace` forces destroying and recreating a specific resource. Option C is incorrect because `terraform validate` never inspects remote state or cloud APIs. Option D is incorrect because `terraform init -reconfigure` reinitializes backend configuration without refreshing resource drift.",
      es: "La opción A es correcta: `terraform apply -refresh-only` genera un plan revisable en modo solo-refresco que muestra los cambios realizados fuera de Terraform y, tras la aprobación, actualiza únicamente el archivo de state sin modificar los objetos remotos. La opción B es incorrecta porque `-replace` fuerza la destrucción y recreación de un recurso específico. La opción C es incorrecta porque `terraform validate` nunca consulta el state ni APIs remotas. La opción D es incorrecta porque `terraform init -reconfigure` reinicializa el backend sin refrescar el drift de recursos.",
    },
  },
  {
    id: "TF004-D6-006",
    examSet: 1,
    domainId: "state-management",
    objectiveId: "6a",
    type: "single-choice",
    accessTier: "free",
    officialDocUrl: "https://developer.hashicorp.com/terraform/language/backend/local",
    officialDocTitle: "Backend Type: local",
    verifiedFact: {
      en: "When no backend or cloud block is configured, Terraform defaults to the local backend, storing state in terraform.tfstate in the working directory and saving the previous version in terraform.tfstate.backup.",
      es: "Cuando no se configura un bloque backend ni cloud, Terraform usa el backend local por defecto, guardando el state en terraform.tfstate dentro del directorio de trabajo y conservando la versión previa en terraform.tfstate.backup.",
    },
    prompt: {
      en: "When you run `terraform apply` in a directory that has neither a `backend` block nor a `cloud` block, where does Terraform store state by default?",
      es: "Cuando ejecutas `terraform apply` en un directorio que no tiene ni bloque `backend` ni bloque `cloud`, ¿dónde almacena Terraform el state por defecto?",
    },
    options: [
      {
        id: "a",
        text: {
          en: "In a local `terraform.tfstate` file in the current working directory (with the prior version saved to `terraform.tfstate.backup`).",
          es: "En un archivo local `terraform.tfstate` en el directorio de trabajo actual (guardando la versión anterior en `terraform.tfstate.backup`).",
        },
      },
      {
        id: "b",
        text: {
          en: "Automatically inside an encrypted HCP Terraform workspace under your GitHub username.",
          es: "Automáticamente dentro de un workspace cifrado de HCP Terraform bajo tu usuario de GitHub.",
        },
      },
      {
        id: "c",
        text: {
          en: "Inside `.terraform.lock.hcl` alongside provider checksums.",
          es: "Dentro de `.terraform.lock.hcl` junto con los checksums de los providers.",
        },
      },
      {
        id: "d",
        text: {
          en: "Terraform refuses to run `terraform apply` until a remote backend is explicitly declared.",
          es: "Terraform rechaza ejecutar `terraform apply` hasta que se declare explícitamente un backend remoto.",
        },
      },
    ],
    correctOptionIds: ["a"],
    explanation: {
      en: "Option A is correct: by default Terraform uses the `local` backend, writing state to `terraform.tfstate` in the working directory and preserving the previous snapshot in `terraform.tfstate.backup`. Option B is incorrect because HCP Terraform requires an explicit `cloud` block. Option C is incorrect because `.terraform.lock.hcl` only tracks provider dependencies. Option D is incorrect because Terraform works out of the box with the local backend.",
      es: "La opción A es correcta: por defecto Terraform utiliza el backend `local`, escribiendo el state en `terraform.tfstate` en el directorio de trabajo y preservando la copia anterior en `terraform.tfstate.backup`. La opción B es incorrecta porque HCP Terraform requiere declarar un bloque `cloud`. La opción C es incorrecta porque `.terraform.lock.hcl` solo registra dependencias de providers. La opción D es incorrecta porque Terraform funciona sin configuración adicional usando el backend local.",
    },
  },
  {
    id: "TF004-D6-007",
    examSet: 1,
    domainId: "state-management",
    objectiveId: "6b",
    type: "single-choice",
    accessTier: "free",
    officialDocUrl:
      "https://developer.hashicorp.com/terraform/cli/commands/force-unlock",
    officialDocTitle: "Command: terraform force-unlock",
    verifiedFact: {
      en: "If a crashed process leaves a remote state lock stuck after automatic unlocking fails, terraform force-unlock <LOCK_ID> manually releases that specific lock.",
      es: "Si un proceso interrumpido deja un state lock remoto atascado tras fallar el desbloqueo automático, terraform force-unlock <LOCK_ID> libera manualmente ese bloqueo específico.",
    },
    prompt: {
      en: "A CI runner crashed mid-apply and left a remote backend state lock orphaned. After confirming no other Terraform run is active, which command manually releases the stuck lock using the ID shown in the error output?",
      es: "Un runner de CI falló en medio de un apply y dejó un state lock remoto huérfano. Tras confirmar que no hay otra ejecución activa de Terraform, ¿qué comando libera manualmente el bloqueo atascado usando el ID mostrado en el error?",
    },
    options: [
      {
        id: "a",
        text: {
          en: "terraform force-unlock <LOCK_ID>",
          es: "terraform force-unlock <LOCK_ID>",
        },
      },
      {
        id: "b",
        text: {
          en: "terraform init -unlock",
          es: "terraform init -unlock",
        },
      },
      {
        id: "c",
        text: {
          en: "terraform state rm lock",
          es: "terraform state rm lock",
        },
      },
      {
        id: "d",
        text: {
          en: "terraform workspace reset",
          es: "terraform workspace reset",
        },
      },
    ],
    correctOptionIds: ["a"],
    explanation: {
      en: "Option A is correct: `terraform force-unlock <LOCK_ID>` manually removes a stale lock when automatic unlocking failed, requiring the exact lock ID as a safeguard. Options B, C, and D are invalid or unrelated commands (`terraform init` has no `-unlock` flag, `terraform state rm` removes resource addresses, and `terraform workspace` has no `reset` subcommand).",
      es: "La opción A es correcta: `terraform force-unlock <LOCK_ID>` elimina manualmente un bloqueo atascado cuando el desbloqueo automático falló, exigiendo el ID exacto del bloqueo como salvaguarda. Las opciones B, C y D son comandos inválidos o no relacionados (`terraform init` no tiene `-unlock`, `terraform state rm` elimina direcciones de recursos y `terraform workspace` no tiene subcomando `reset`).",
    },
  },
  {
    id: "TF004-D6-008",
    examSet: 1,
    domainId: "state-management",
    objectiveId: "6c",
    type: "single-choice",
    accessTier: "free",
    officialDocUrl:
      "https://developer.hashicorp.com/terraform/language/state/remote-state-data",
    officialDocTitle: "The terraform_remote_state Data Source",
    verifiedFact: {
      en: "The terraform_remote_state data source retrieves only the root module output values from another Terraform configuration's remote state file; internal resources and child module outputs are not directly exposed.",
      es: "El data source terraform_remote_state recupera únicamente los valores output del módulo raíz del state remoto de otra configuración de Terraform; los recursos internos y los outputs de módulos hijo no quedan expuestos directamente.",
    },
    prompt: {
      en: "Workspace B uses a `terraform_remote_state` data source to read from Workspace A's remote state. Which values from Workspace A are accessible via `data.terraform_remote_state.<NAME>.outputs`?",
      es: "El workspace B usa un data source `terraform_remote_state` para leer el state remoto del workspace A. ¿Qué valores del workspace A son accesibles mediante `data.terraform_remote_state.<NAME>.outputs`?",
    },
    options: [
      {
        id: "a",
        text: {
          en: "Only the values explicitly declared in root module `output` blocks of Workspace A.",
          es: "Únicamente los valores declarados explícitamente en bloques `output` del módulo raíz del workspace A.",
        },
      },
      {
        id: "b",
        text: {
          en: "Every internal resource attribute in Workspace A, even without any `output` blocks declared.",
          es: "Todos los atributos internos de cada recurso del workspace A, incluso sin declarar ningún bloque `output`.",
        },
      },
      {
        id: "c",
        text: {
          en: "Only `locals` values defined inside Workspace A's child modules.",
          es: "Solo los valores `locals` definidos dentro de los módulos hijo del workspace A.",
        },
      },
      {
        id: "d",
        text: {
          en: "Write-only arguments (`*_wo`) and ephemeral resource attributes from Workspace A.",
          es: "Argumentos write-only (`*_wo`) y atributos de recursos ephemeral del workspace A.",
        },
      },
    ],
    correctOptionIds: ["a"],
    explanation: {
      en: "Option A is correct: `terraform_remote_state` only exposes root module `output` values from the target state snapshot. Option B is incorrect because internal resource attributes are not directly addressable through `terraform_remote_state`. Option C is incorrect because `locals` are private to their module and never exported in state outputs. Option D is incorrect because ephemeral values and write-only arguments are never persisted to state.",
      es: "La opción A es correcta: `terraform_remote_state` expone únicamente los valores `output` del módulo raíz de la instantánea de state objetivo. La opción B es incorrecta porque los atributos internos de recursos no se direccionan directamente mediante `terraform_remote_state`. La opción C es incorrecta porque los `locals` son privados a su módulo y nunca se exportan como outputs en el state. La opción D es incorrecta porque los valores ephemeral y argumentos write-only jamás se guardan en el state.",
    },
  },
];
