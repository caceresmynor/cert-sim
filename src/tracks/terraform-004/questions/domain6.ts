import type { ExamQuestion } from "../../../shared/trackSchema.ts";

export const DOMAIN_6_QUESTIONS: readonly ExamQuestion[] = [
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
  {
    id: "TF004-D6-003",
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
];
