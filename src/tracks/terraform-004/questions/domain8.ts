import type { ExamQuestion } from "../../../shared/trackSchema.ts";

export const DOMAIN_8_QUESTIONS: readonly ExamQuestion[] = [
  {
    id: "TF004-D8-001",
    examSet: 1,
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
    examSet: 1,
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
  {
    id: "TF004-D8-003",
    examSet: 1,
    domainId: "hcp-terraform",
    objectiveId: "8b",
    type: "single-choice",
    accessTier: "free",
    officialDocUrl:
      "https://developer.hashicorp.com/terraform/cloud-docs/workspaces/run/states",
    officialDocTitle: "Run States and Stages in HCP Terraform",
    verifiedFact: {
      en: "In HCP Terraform, policy checks (Sentinel or OPA) execute after the plan stage (and cost estimation, if enabled) and before the apply stage, allowing non-compliant changes to be blocked before provisioning.",
      es: "En HCP Terraform, las evaluaciones de políticas (Sentinel u OPA) se ejecutan después de la etapa de plan (y estimación de costos, si está habilitada) y antes de la etapa de apply, permitiendo bloquear cambios no conformes antes del aprovisionamiento.",
    },
    prompt: {
      en: "At what stage of an HCP Terraform run are Sentinel or Open Policy Agent (OPA) policy checks evaluated?",
      es: "¿En qué etapa de un run de HCP Terraform se evalúan las políticas de Sentinel u Open Policy Agent (OPA)?",
    },
    options: [
      {
        id: "a",
        text: {
          en: "After the plan stage completes and before the apply stage modifies real infrastructure.",
          es: "Después de completarse la etapa de plan y antes de que la etapa de apply modifique la infraestructura real.",
        },
      },
      {
        id: "b",
        text: {
          en: "Only after terraform apply finishes creating all resources in the cloud provider.",
          es: "Únicamente después de que terraform apply termine de crear todos los recursos en el proveedor cloud.",
        },
      },
      {
        id: "c",
        text: {
          en: "During terraform fmt on the developer's local workstation before committing to Git.",
          es: "Durante terraform fmt en la estación local del desarrollador antes de hacer commit en Git.",
        },
      },
      {
        id: "d",
        text: {
          en: "Only when running terraform destroy in local execution mode.",
          es: "Solo al ejecutar terraform destroy en modo de ejecución local.",
        },
      },
    ],
    correctOptionIds: ["a"],
    explanation: {
      en: "Option A is correct: HCP Terraform runs execute stages in order—plan, cost estimation, policy check, and apply—so Sentinel and OPA policies inspect the generated plan and can prevent non-compliant infrastructure from ever being provisioned. Option B is incorrect because post-apply enforcement would be too late to block bad changes. Option C is incorrect because `terraform fmt` only formats HCL locally. Option D is incorrect because policy checks run during remote HCP Terraform plans/applies, not local-only execution.",
      es: "La opción A es correcta: los runs de HCP Terraform ejecutan las etapas en orden —plan, estimación de costos, verificación de políticas y apply—, de modo que Sentinel y OPA inspeccionan el plan generado y pueden bloquear infraestructura no conforme antes de aprovisionarla. La opción B es incorrecta porque evaluar tras el apply sería demasiado tarde para prevenir cambios indebidos. La opción C es incorrecta porque `terraform fmt` solo formatea HCL localmente. La opción D es incorrecta porque las políticas se evalúan en runs remotos de HCP Terraform, no en ejecución puramente local.",
    },
  },
  {
    id: "TF004-D8-004",
    examSet: 1,
    domainId: "hcp-terraform",
    objectiveId: "8a",
    type: "single-choice",
    accessTier: "free",
    officialDocUrl:
      "https://developer.hashicorp.com/terraform/cloud-docs/workspaces/run/ui",
    officialDocTitle: "UI and VCS-Driven Run Workflow in HCP Terraform",
    verifiedFact: {
      en: "When an HCP Terraform workspace is connected to a VCS repository, opening or updating a pull request automatically triggers a speculative plan (plan-only run) that cannot be applied.",
      es: "Cuando un workspace de HCP Terraform está conectado a un repositorio VCS, abrir o actualizar un pull request dispara automáticamente un plan especulativo (solo plan) que no puede aplicarse.",
    },
    prompt: {
      en: "A team connects an HCP Terraform workspace to a GitHub repository using the VCS-driven workflow. What happens automatically when a developer opens a pull request targeting the tracked branch?",
      es: "Un equipo conecta un workspace de HCP Terraform a un repositorio de GitHub mediante el flujo VCS-driven. ¿Qué ocurre automáticamente cuando un desarrollador abre un pull request dirigido a la rama configurada?",
    },
    options: [
      {
        id: "a",
        text: {
          en: "HCP Terraform runs a speculative plan so reviewers can inspect proposed infrastructure changes, and that speculative run cannot be applied.",
          es: "HCP Terraform ejecuta un plan especulativo para que los revisores inspeccionen los cambios propuestos, y dicho run especulativo no puede aplicarse.",
        },
      },
      {
        id: "b",
        text: {
          en: "HCP Terraform immediately applies the pull request changes to production before the pull request is merged.",
          es: "HCP Terraform aplica inmediatamente los cambios del pull request en producción antes de hacer merge.",
        },
      },
      {
        id: "c",
        text: {
          en: "HCP Terraform creates a brand-new permanent workspace for every commit in the pull request.",
          es: "HCP Terraform crea un nuevo workspace permanente por cada commit del pull request.",
        },
      },
      {
        id: "d",
        text: {
          en: "HCP Terraform locks the Git repository until an administrator runs terraform login locally.",
          es: "HCP Terraform bloquea el repositorio Git hasta que un administrador ejecute terraform login localmente.",
        },
      },
    ],
    correctOptionIds: ["a"],
    explanation: {
      en: "Option A is correct: in the VCS-driven workflow, pull requests automatically queue speculative plans to preview the exact diff and report status back to the VCS, without allowing apply until merged into the workspace's tracked branch. Option B is incorrect because PR runs are strictly plan-only. Option C is incorrect because speculative plans execute against the connected workspace without creating new workspaces. Option D is incorrect because VCS integration runs remotely without requiring local `terraform login`.",
      es: "La opción A es correcta: en el flujo VCS-driven, los pull requests encolan automáticamente planes especulativos para previsualizar el diff exacto y reportar el estado al VCS, sin permitir apply hasta que se integren en la rama configurada. La opción B es incorrecta porque los runs de PR son estrictamente de solo plan. La opción C es incorrecta porque los planes especulativos corren sobre el workspace conectado sin crear nuevos workspaces. La opción D es incorrecta porque la integración VCS se ejecuta de forma remota sin requerir `terraform login` local.",
    },
  },
  {
    id: "TF004-D8-005",
    examSet: 1,
    domainId: "hcp-terraform",
    objectiveId: "8c",
    type: "multiple-select",
    accessTier: "free",
    officialDocUrl: "https://developer.hashicorp.com/terraform/cloud-docs/variables",
    officialDocTitle: "Variables in HCP Terraform",
    verifiedFact: {
      en: "HCP Terraform variable sets allow sharing Terraform and environment variables across multiple workspaces or projects, and marking a variable as Sensitive makes it write-only in the UI and API so its value cannot be read back.",
      es: "Los variable sets de HCP Terraform permiten compartir variables de Terraform y de entorno entre múltiples workspaces o projects, y marcar una variable como Sensitive la vuelve de solo escritura en la UI y la API para que su valor no pueda leerse nuevamente.",
    },
    prompt: {
      en: "Which TWO statements accurately describe managing variables and variable sets in HCP Terraform?",
      es: "¿Cuáles DOS afirmaciones describen con precisión la gestión de variables y variable sets en HCP Terraform?",
    },
    options: [
      {
        id: "a",
        text: {
          en: "Variable sets let you define common Terraform or environment variables once and apply them to selected workspaces, specific projects, or globally across the organization.",
          es: "Los variable sets permiten definir variables comunes de Terraform o de entorno una sola vez y aplicarlas a workspaces seleccionados, projects específicos o globalmente en la organización.",
        },
      },
      {
        id: "b",
        text: {
          en: "Workspace-specific variables take precedence over variables with the same key inherited from a variable set.",
          es: "Las variables específicas de un workspace tienen precedencia sobre variables con la misma clave heredadas de un variable set.",
        },
      },
      {
        id: "c",
        text: {
          en: "Variables marked Sensitive in HCP Terraform remain readable in plain text in the workspace UI for any team member with read access.",
          es: "Las variables marcadas como Sensitive en HCP Terraform permanecen legibles en texto plano en la UI del workspace para cualquier miembro con acceso de lectura.",
        },
      },
      {
        id: "d",
        text: {
          en: "HCP Terraform variable sets can only store Terraform input variables and cannot define cloud provider environment variables.",
          es: "Los variable sets de HCP Terraform solo pueden almacenar variables de entrada de Terraform y no permiten definir variables de entorno para providers cloud.",
        },
      },
    ],
    correctOptionIds: ["a", "b"],
    explanation: {
      en: "Options A and B are correct: variable sets support both Terraform variables and environment variables scoped globally, to projects, or to specific workspaces, and workspace-level variables override variable set values with the same key. Option C is incorrect because Sensitive variables in HCP Terraform are write-only in the UI/API—nobody can read them back after saving. Option D is incorrect because variable sets support both Terraform and environment variables.",
      es: "Las opciones A y B son correctas: los variable sets admiten tanto variables de Terraform como variables de entorno con alcance global, de project o de workspaces específicos, y las variables a nivel de workspace sobrescriben los valores de un variable set con la misma clave. La opción C es incorrecta porque las variables Sensitive en HCP Terraform son de solo escritura en la UI/API y nadie puede leerlas de vuelta tras guardarlas. La opción D es incorrecta porque los variable sets soportan ambos tipos de variables.",
    },
  },
  {
    id: "TF004-D8-006",
    examSet: 1,
    domainId: "hcp-terraform",
    objectiveId: "8b",
    type: "single-choice",
    accessTier: "free",
    officialDocUrl: "https://developer.hashicorp.com/terraform/cloud-docs/registry",
    officialDocTitle: "Private Registry in HCP Terraform",
    verifiedFact: {
      en: "The HCP Terraform Private Registry lets an organization publish, version, and share internal Terraform modules and private providers securely within the organization, with access governed by organization permissions.",
      es: "El Private Registry de HCP Terraform permite a una organización publicar, versionar y compartir módulos internos de Terraform y providers privados de forma segura dentro de la organización, con acceso gobernado por los permisos de la organización.",
    },
    prompt: {
      en: "An enterprise platform team wants to distribute internally vetted, versioned Terraform modules and custom providers exclusively to its own engineering teams without exposing them on the public Terraform Registry. Which HCP Terraform feature fulfills this requirement?",
      es: "Un equipo de plataforma empresarial quiere distribuir módulos de Terraform versionados y providers propios exclusivamente entre sus equipos internos sin exponerlos en el Terraform Registry público. ¿Qué capacidad de HCP Terraform cumple este requisito?",
    },
    options: [
      {
        id: "a",
        text: {
          en: "The HCP Terraform Private Registry",
          es: "El Private Registry de HCP Terraform",
        },
      },
      {
        id: "b",
        text: {
          en: "Workspace Run Triggers",
          es: "Los Run Triggers de workspaces",
        },
      },
      {
        id: "c",
        text: {
          en: "Local execution mode",
          es: "El modo de ejecución local",
        },
      },
      {
        id: "d",
        text: {
          en: "The `terraform_remote_state` data source",
          es: "El data source `terraform_remote_state`",
        },
      },
    ],
    correctOptionIds: ["a"],
    explanation: {
      en: "Option A is correct: the HCP Terraform Private Registry hosts versioned private modules and private providers scoped strictly to your organization (`app.terraform.io/<ORG>/<NAME>/<PROVIDER>`). Option B is incorrect because run triggers chain runs between workspaces. Option C is incorrect because local execution mode runs plans/applies on a local machine while storing state in HCP Terraform. Option D is incorrect because `terraform_remote_state` reads root outputs from another state, not module packages.",
      es: "La opción A es correcta: el Private Registry de HCP Terraform aloja módulos privados versionados y providers privados restringidos a tu organización (`app.terraform.io/<ORG>/<NAME>/<PROVIDER>`). La opción B es incorrecta porque los run triggers encadenan ejecuciones entre workspaces. La opción C es incorrecta porque el modo de ejecución local ejecuta plan/apply en tu máquina usando HCP Terraform solo para el state. La opción D es incorrecta porque `terraform_remote_state` lee outputs de otro state, no paquetes de módulos.",
    },
  },
  {
    id: "TF004-D8-007",
    examSet: 1,
    domainId: "hcp-terraform",
    objectiveId: "8a",
    type: "single-choice",
    accessTier: "free",
    officialDocUrl:
      "https://developer.hashicorp.com/terraform/cloud-docs/workspaces/settings",
    officialDocTitle: "Workspace Settings — Execution Mode",
    verifiedFact: {
      en: "HCP Terraform workspaces support three execution modes: Remote (runs on HCP Terraform's managed infrastructure), Agent (runs on self-hosted HCP Terraform Agents inside private or on-premises networks), and Local (runs on your local machine while using HCP Terraform solely for remote state storage).",
      es: "Los workspaces de HCP Terraform soportan tres modos de ejecución: Remote (corre en la infraestructura gestionada de HCP Terraform), Agent (corre en HCP Terraform Agents autoalojados dentro de redes privadas u on-premises) y Local (corre en tu máquina local usando HCP Terraform solo para guardar el state remoto).",
    },
    prompt: {
      en: "Your organization manages on-premises virtualization endpoints inside an isolated private network that cannot be reached from public internet IP addresses, yet you still want centralized HCP Terraform runs, policy checks, and state management. Which workspace execution mode should you select?",
      es: "Tu organización gestiona endpoints de virtualización on-premises dentro de una red privada aislada inaccesible desde internet público, pero deseas mantener runs centralizados, políticas y gestión de state en HCP Terraform. ¿Qué modo de ejecución de workspace debes seleccionar?",
    },
    options: [
      {
        id: "a",
        text: {
          en: "Agent execution mode, running self-hosted HCP Terraform Agents inside the private network.",
          es: "Modo de ejecución Agent, ejecutando HCP Terraform Agents autoalojados dentro de la red privada.",
        },
      },
      {
        id: "b",
        text: {
          en: "Local execution mode, which automatically evaluates Sentinel policies on developer laptops.",
          es: "Modo de ejecución Local, que evalúa automáticamente políticas Sentinel en los portátiles de los desarrolladores.",
        },
      },
      {
        id: "c",
        text: {
          en: "Remote execution mode without any network connectivity or agents.",
          es: "Modo de ejecución Remote sin ninguna conectividad de red ni agentes.",
        },
      },
      {
        id: "d",
        text: {
          en: "Speculative-only mode, which applies changes directly from pull requests.",
          es: "Modo solo especulativo, que aplica cambios directamente desde pull requests.",
        },
      },
    ],
    correctOptionIds: ["a"],
    explanation: {
      en: "Option A is correct: Agent execution mode deploys lightweight HCP Terraform Agents inside your private or on-premises network that poll HCP Terraform outbound over HTTPS and execute plans/applies against internal endpoints while preserving HCP Terraform governance. Option B is incorrect because Local execution mode bypasses HCP Terraform remote runs and policy checks. Option C is incorrect because HCP Terraform's public runners cannot reach an isolated private network. Option D is incorrect because speculative plans can never apply changes.",
      es: "La opción A es correcta: el modo de ejecución Agent despliega HCP Terraform Agents ligeros dentro de tu red privada u on-premises que se comunican hacia afuera por HTTPS con HCP Terraform y ejecutan plan/apply contra los endpoints internos conservando la gobernanza centralizada. La opción B es incorrecta porque el modo Local omite los runs remotos y las políticas en HCP Terraform. La opción C es incorrecta porque los runners públicos de HCP Terraform no alcanzan redes privadas aisladas. La opción D es incorrecta porque los planes especulativos nunca pueden aplicarse.",
    },
  },
  {
    id: "TF004-D8-008",
    examSet: 1,
    domainId: "hcp-terraform",
    objectiveId: "8d",
    type: "single-choice",
    accessTier: "free",
    officialDocUrl: "https://developer.hashicorp.com/terraform/cli/commands/login",
    officialDocTitle: "Command: terraform login",
    verifiedFact: {
      en: "Running terraform login obtains an API token for HCP Terraform (app.terraform.io) or another Terraform-compatible host and saves it locally in the CLI credentials file for CLI-driven workflows and private registry access.",
      es: "Ejecutar terraform login obtiene un token de API para HCP Terraform (app.terraform.io) u otro host compatible con Terraform y lo guarda localmente en el archivo de credenciales de la CLI para flujos CLI-driven y acceso al private registry.",
    },
    prompt: {
      en: "Before running `terraform init` against a configuration with a `cloud` block for `app.terraform.io` on a fresh developer workstation, which CLI command obtains and stores your HCP Terraform user API token locally?",
      es: "Antes de ejecutar `terraform init` sobre una configuración con bloque `cloud` para `app.terraform.io` en una estación de trabajo nueva, ¿qué comando CLI obtiene y almacena localmente tu token de API de usuario de HCP Terraform?",
    },
    options: [
      {
        id: "a",
        text: {
          en: "terraform login",
          es: "terraform login",
        },
      },
      {
        id: "b",
        text: {
          en: "terraform init -auth",
          es: "terraform init -auth",
        },
      },
      {
        id: "c",
        text: {
          en: "terraform workspace select",
          es: "terraform workspace select",
        },
      },
      {
        id: "d",
        text: {
          en: "terraform providers lock",
          es: "terraform providers lock",
        },
      },
    ],
    correctOptionIds: ["a"],
    explanation: {
      en: "Option A is correct: `terraform login` (defaulting to `app.terraform.io`) opens the HCP Terraform token generation flow and stores the resulting API token in your local CLI credentials file (`credentials.tfrc.json`). Option B is incorrect because `terraform init` has no `-auth` flag. Option C is incorrect because `terraform workspace select` switches workspaces rather than authenticating. Option D is incorrect because `terraform providers lock` writes multi-platform provider hashes to `.terraform.lock.hcl`.",
      es: "La opción A es correcta: `terraform login` (que por defecto apunta a `app.terraform.io`) inicia el flujo de generación de token de HCP Terraform y guarda el token de API en el archivo local de credenciales de la CLI (`credentials.tfrc.json`). La opción B es incorrecta porque `terraform init` no tiene una bandera `-auth`. La opción C es incorrecta porque `terraform workspace select` cambia de workspace y no autentica. La opción D es incorrecta porque `terraform providers lock` escribe hashes multiplataforma en `.terraform.lock.hcl`.",
    },
  },
];
