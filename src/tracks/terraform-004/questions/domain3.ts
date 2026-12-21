import type { ExamQuestion } from "../../../shared/trackSchema.ts";

export const DOMAIN_3_QUESTIONS: readonly ExamQuestion[] = [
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
      en: "The correct answer is False. `terraform validate` runs purely offline against the initialized working directory to verify HCL syntax, attribute names, and value types without querying remote APIs or remote state. Checking remote infrastructure requires `terraform plan` or `terraform apply`. True is incorrect because `terraform validate` never contacts external cloud APIs.",
      es: "La respuesta correcta es Falso: `terraform validate` se ejecuta de forma local sobre el directorio inicializado para verificar sintaxis HCL, nombres de atributos y tipos de valores sin consultar APIs remotas ni el state remoto. Comprobar la infraestructura remota requiere `terraform plan` o `terraform apply`. La afirmación es falsa porque `terraform validate` nunca contacta APIs externas de la nube.",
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
  {
    id: "TF004-D3-003",
    domainId: "core-workflow",
    objectiveId: "3d",
    type: "single-choice",
    accessTier: "free",
    officialDocUrl: "https://developer.hashicorp.com/terraform/cli/commands/plan",
    officialDocTitle: "Command: terraform plan",
    verifiedFact: {
      en: "Running terraform plan -out=tfplan saves the exact execution plan to a file; passing that file to terraform apply tfplan applies only those saved actions without prompting for interactive confirmation.",
      es: "Ejecutar terraform plan -out=tfplan guarda el plan de ejecución exacto en un archivo; pasar ese archivo a terraform apply tfplan aplica únicamente esas acciones guardadas sin pedir confirmación interactiva.",
    },
    prompt: {
      en: "In a CI/CD pipeline, you run `terraform plan -out=release.tfplan` and later execute `terraform apply release.tfplan`. What is the main advantage of passing a saved plan file to `terraform apply`?",
      es: "En un pipeline de CI/CD ejecutas `terraform plan -out=release.tfplan` y más tarde `terraform apply release.tfplan`. ¿Cuál es la ventaja principal de pasar un archivo de plan guardado a `terraform apply`?",
    },
    options: [
      {
        id: "a",
        text: {
          en: "Terraform guarantees that only the exact reviewed actions in release.tfplan are executed and skips the interactive approval prompt.",
          es: "Terraform garantiza que solo se ejecuten las acciones exactas revisadas en release.tfplan y omite el aviso de confirmación interactiva.",
        },
      },
      {
        id: "b",
        text: {
          en: "Terraform automatically encrypts all sensitive values in release.tfplan so the file can be safely published in a public repository.",
          es: "Terraform cifra automáticamente todos los valores sensibles en release.tfplan para poder publicarlo en un repositorio público.",
        },
      },
      {
        id: "c",
        text: {
          en: "Terraform bypasses backend state locking because the plan was already validated.",
          es: "Terraform omite el state locking del backend porque el plan ya fue validado.",
        },
      },
      {
        id: "d",
        text: {
          en: "Terraform skips provider installation so terraform init does not need to run in the apply job.",
          es: "Terraform omite la instalación de providers, por lo que no hace falta ejecutar terraform init en el job de apply.",
        },
      },
    ],
    correctOptionIds: ["a"],
    explanation: {
      en: "Option A is correct: passing a saved plan file to `terraform apply` executes the exact reviewed diff without regenerating a potentially different plan and without requiring interactive confirmation. Option B is incorrect because saved plan files can contain sensitive values in cleartext and must be protected. Option C is incorrect because `terraform apply` still acquires state locks on backends that support locking. Option D is incorrect because the working directory still must be initialized with `terraform init`.",
      es: "La opción A es correcta: pasar un archivo de plan guardado a `terraform apply` ejecuta exactamente el diff revisado sin regenerar un plan distinto y sin requerir confirmación interactiva. La opción B es incorrecta porque los archivos de plan pueden contener valores sensibles en texto plano y deben protegerse. La opción C es incorrecta porque `terraform apply` sigue adquiriendo el state lock cuando el backend lo soporta. La opción D es incorrecta porque el directorio de trabajo debe seguir inicializándose con `terraform init`.",
    },
  },
  {
    id: "TF004-D3-004",
    domainId: "core-workflow",
    objectiveId: "3g",
    type: "single-choice",
    accessTier: "free",
    officialDocUrl: "https://developer.hashicorp.com/terraform/cli/commands/fmt",
    officialDocTitle: "Command: terraform fmt",
    verifiedFact: {
      en: "terraform fmt -check -recursive inspects configuration files across subdirectories without modifying them and returns a non-zero exit code if any file is not canonically formatted.",
      es: "terraform fmt -check -recursive inspecciona los archivos de configuración en subdirectorios sin modificarlos y devuelve un código de salida distinto de cero si algún archivo no cumple el formato canónico.",
    },
    prompt: {
      en: "Which command should you add to a CI pull-request check to fail the build if any `.tf` file in the repository or its child modules is not canonically formatted, without rewriting files?",
      es: "¿Qué comando debes agregar a una verificación de pull request en CI para fallar el build si algún archivo `.tf` del repositorio o sus módulos hijo no tiene el formato canónico, sin modificar los archivos?",
    },
    options: [
      {
        id: "a",
        text: {
          en: "terraform fmt -check -recursive",
          es: "terraform fmt -check -recursive",
        },
      },
      {
        id: "b",
        text: {
          en: "terraform validate -fmt",
          es: "terraform validate -fmt",
        },
      },
      {
        id: "c",
        text: {
          en: "terraform fmt -write=true",
          es: "terraform fmt -write=true",
        },
      },
      {
        id: "d",
        text: {
          en: "terraform plan -check-style",
          es: "terraform plan -check-style",
        },
      },
    ],
    correctOptionIds: ["a"],
    explanation: {
      en: "Option A is correct: `-check` verifies canonical formatting without rewriting files and exits non-zero on formatting diffs, while `-recursive` traverses child module subdirectories. Option B is incorrect because `terraform validate` has no `-fmt` flag. Option C is incorrect because `-write=true` modifies files in place and only checks the current directory unless `-recursive` is passed. Option D is incorrect because `terraform plan` does not check HCL style formatting.",
      es: "La opción A es correcta: `-check` verifica el formato canónico sin reescribir archivos y devuelve un código distinto de cero si hay diferencias, mientras que `-recursive` recorre los subdirectorios de módulos hijo. La opción B es incorrecta porque `terraform validate` no tiene la bandera `-fmt`. La opción C es incorrecta porque `-write=true` modifica archivos en sitio y solo revisa el directorio actual salvo que se pase `-recursive`. La opción D es incorrecta porque `terraform plan` no valida el formato de estilo HCL.",
    },
  },
  {
    id: "TF004-D3-005",
    domainId: "core-workflow",
    objectiveId: "3f",
    type: "single-choice",
    accessTier: "free",
    officialDocUrl: "https://developer.hashicorp.com/terraform/cli/commands/destroy",
    officialDocTitle: "Command: terraform destroy",
    verifiedFact: {
      en: "terraform destroy is a convenience alias for terraform apply -destroy; to preview what would be destroyed without deleting anything, run terraform plan -destroy.",
      es: "terraform destroy es un alias conveniente de terraform apply -destroy; para previsualizar qué se destruiría sin eliminar nada, se ejecuta terraform plan -destroy.",
    },
    prompt: {
      en: "Before tearing down an ephemeral staging workspace, you want to inspect the exact list of resources that would be deleted without actually destroying anything yet. Which command achieves this?",
      es: "Antes de desmontar un workspace temporal de staging, quieres inspeccionar la lista exacta de recursos que se eliminarían sin destruir nada todavía. ¿Qué comando logra esto?",
    },
    options: [
      {
        id: "a",
        text: {
          en: "terraform plan -destroy",
          es: "terraform plan -destroy",
        },
      },
      {
        id: "b",
        text: {
          en: "terraform destroy -auto-approve",
          es: "terraform destroy -auto-approve",
        },
      },
      {
        id: "c",
        text: {
          en: "terraform apply -refresh-only",
          es: "terraform apply -refresh-only",
        },
      },
      {
        id: "d",
        text: {
          en: "terraform state rm *",
          es: "terraform state rm *",
        },
      },
    ],
    correctOptionIds: ["a"],
    explanation: {
      en: "Option A is correct: `terraform plan -destroy` runs a speculative plan in destroy mode and shows every object slated for deletion without applying changes. Option B is incorrect because `-auto-approve` immediately destroys all managed infrastructure without confirmation. Option C is incorrect because `-refresh-only` reconciles state with real infrastructure without destroying resources. Option D is incorrect because `terraform state rm` detaches resources from state rather than planning their destruction.",
      es: "La opción A es correcta: `terraform plan -destroy` ejecuta un plan especulativo en modo destrucción y muestra cada objeto que se eliminaría sin aplicar cambios. La opción B es incorrecta porque `-auto-approve` destruye inmediatamente toda la infraestructura gestionada sin confirmación. La opción C es incorrecta porque `-refresh-only` sincroniza el state con la infraestructura real sin destruir recursos. La opción D es incorrecta porque `terraform state rm` desvincula recursos del state en lugar de planificar su destrucción.",
    },
  },
];
