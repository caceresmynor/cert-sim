import type { ExamDomain } from "../../shared/trackSchema.ts";

export const TERRAFORM_004_ALLOWED_DOC_PREFIXES = [
  "https://developer.hashicorp.com/terraform/",
  "https://developer.hashicorp.com/hcp/",
] as const;

export const TERRAFORM_004_DOMAINS: readonly ExamDomain[] = [
  {
    id: "iac-concepts",
    code: "1",
    name: {
      en: "Infrastructure as Code (IaC) with Terraform",
      es: "Infrastructure as Code (IaC) con Terraform",
    },
    objectives: [
      {
        id: "1a",
        title: {
          en: "Explain what IaC is",
          es: "Explicar qué es IaC",
        },
        officialDocUrl: "https://developer.hashicorp.com/terraform/intro",
        officialDocTitle: "What is Terraform?",
      },
      {
        id: "1b",
        title: {
          en: "Describe the advantages of IaC patterns",
          es: "Describir las ventajas de los patrones de IaC",
        },
        officialDocUrl: "https://developer.hashicorp.com/terraform/intro/terraform-editions",
        officialDocTitle: "Terraform Editions",
      },
      {
        id: "1c",
        title: {
          en: "Explain how Terraform manages multi-cloud, hybrid cloud, and service-agnostic workflows",
          es: "Explicar cómo Terraform gestiona flujos multi-cloud, híbridos y agnósticos de servicio",
        },
        officialDocUrl: "https://developer.hashicorp.com/terraform/intro",
        officialDocTitle: "What is Terraform? — Multi-Provider Workflows",
      },
    ],
  },
  {
    id: "terraform-fundamentals",
    code: "2",
    name: {
      en: "Terraform fundamentals",
      es: "Fundamentos de Terraform",
    },
    objectives: [
      {
        id: "2a",
        title: {
          en: "Install and version Terraform providers",
          es: "Instalar y versionar providers de Terraform",
        },
        officialDocUrl:
          "https://developer.hashicorp.com/terraform/language/files/dependency-lock",
        officialDocTitle: "Dependency Lock File (.terraform.lock.hcl)",
      },
      {
        id: "2b",
        title: {
          en: "Describe how Terraform uses providers",
          es: "Describir cómo Terraform utiliza los providers",
        },
        officialDocUrl: "https://developer.hashicorp.com/terraform/language/providers",
        officialDocTitle: "Providers Overview",
      },
      {
        id: "2c",
        title: {
          en: "Write Terraform configuration using multiple providers",
          es: "Escribir configuración de Terraform usando múltiples providers",
        },
        officialDocUrl: "https://developer.hashicorp.com/terraform/language/block/provider",
        officialDocTitle: "provider Block Reference",
      },
      {
        id: "2d",
        title: {
          en: "Explain how Terraform uses and manages state",
          es: "Explicar cómo Terraform usa y gestiona el state",
        },
        officialDocUrl: "https://developer.hashicorp.com/terraform/language/state/purpose",
        officialDocTitle: "Purpose of Terraform State",
      },
    ],
  },
  {
    id: "core-workflow",
    code: "3",
    name: {
      en: "Core Terraform workflow",
      es: "Flujo de trabajo principal de Terraform",
    },
    objectives: [
      {
        id: "3a",
        title: {
          en: "Describe the Terraform workflow",
          es: "Describir el flujo de trabajo de Terraform",
        },
        officialDocUrl: "https://developer.hashicorp.com/terraform/cli/run",
        officialDocTitle: "Terraform Workflow for Provisioning Infrastructure",
      },
      {
        id: "3b",
        title: {
          en: "Initialize a Terraform working directory",
          es: "Inicializar un directorio de trabajo de Terraform",
        },
        officialDocUrl: "https://developer.hashicorp.com/terraform/cli/commands/init",
        officialDocTitle: "Command: terraform init",
      },
      {
        id: "3c",
        title: {
          en: "Validate a Terraform configuration",
          es: "Validar una configuración de Terraform",
        },
        officialDocUrl: "https://developer.hashicorp.com/terraform/cli/commands/validate",
        officialDocTitle: "Command: terraform validate",
      },
      {
        id: "3d",
        title: {
          en: "Generate and review an execution plan for Terraform",
          es: "Generar y revisar un plan de ejecución en Terraform",
        },
        officialDocUrl: "https://developer.hashicorp.com/terraform/cli/commands/plan",
        officialDocTitle: "Command: terraform plan",
      },
      {
        id: "3e",
        title: {
          en: "Apply changes to infrastructure with Terraform",
          es: "Aplicar cambios a la infraestructura con Terraform",
        },
        officialDocUrl: "https://developer.hashicorp.com/terraform/cli/commands/apply",
        officialDocTitle: "Command: terraform apply",
      },
      {
        id: "3f",
        title: {
          en: "Destroy Terraform-managed infrastructure",
          es: "Destruir infraestructura gestionada por Terraform",
        },
        officialDocUrl: "https://developer.hashicorp.com/terraform/cli/commands/destroy",
        officialDocTitle: "Command: terraform destroy",
      },
      {
        id: "3g",
        title: {
          en: "Apply formatting and style adjustments to a configuration",
          es: "Aplicar formato y ajustes de estilo a una configuración",
        },
        officialDocUrl: "https://developer.hashicorp.com/terraform/cli/commands/fmt",
        officialDocTitle: "Command: terraform fmt",
      },
    ],
  },
  {
    id: "terraform-configuration",
    code: "4",
    name: {
      en: "Terraform configuration",
      es: "Configuración de Terraform",
    },
    objectives: [
      {
        id: "4a",
        title: {
          en: "Use and differentiate resource and data blocks",
          es: "Usar y diferenciar bloques resource y data",
        },
        officialDocUrl: "https://developer.hashicorp.com/terraform/language/data-sources",
        officialDocTitle: "Query Data from External Sources",
      },
      {
        id: "4b",
        title: {
          en: "Refer to resource attributes and create cross-resource references",
          es: "Referenciar atributos de recursos y crear referencias entre recursos",
        },
        officialDocUrl:
          "https://developer.hashicorp.com/terraform/language/expressions/references",
        officialDocTitle: "References to Values",
      },
      {
        id: "4c",
        title: {
          en: "Use variables and outputs",
          es: "Usar variables y outputs",
        },
        officialDocUrl: "https://developer.hashicorp.com/terraform/language/values/variables",
        officialDocTitle: "Use Input Variables",
      },
      {
        id: "4d",
        title: {
          en: "Understand and use complex types",
          es: "Comprender y usar tipos complejos",
        },
        officialDocUrl: "https://developer.hashicorp.com/terraform/language/expressions/types",
        officialDocTitle: "Types and Values",
      },
      {
        id: "4e",
        title: {
          en: "Write dynamic configuration using expressions and functions",
          es: "Escribir configuración dinámica con expresiones y funciones",
        },
        officialDocUrl: "https://developer.hashicorp.com/terraform/language/functions",
        officialDocTitle: "Built-in Functions",
      },
      {
        id: "4f",
        title: {
          en: "Define resource dependencies and lifecycle rules (depends_on, create_before_destroy)",
          es: "Definir dependencias de recursos y reglas de lifecycle (depends_on, create_before_destroy)",
        },
        officialDocUrl:
          "https://developer.hashicorp.com/terraform/language/meta-arguments/lifecycle",
        officialDocTitle: "lifecycle Meta-Argument Reference",
      },
      {
        id: "4g",
        title: {
          en: "Validate configuration using custom conditions and check blocks",
          es: "Validar configuración usando condiciones personalizadas y bloques check",
        },
        officialDocUrl: "https://developer.hashicorp.com/terraform/language/block/check",
        officialDocTitle: "check Block Reference",
      },
      {
        id: "4h",
        title: {
          en: "Manage sensitive data with ephemeral values, write-only arguments, and Vault",
          es: "Gestionar datos sensibles con valores ephemeral, argumentos write-only y Vault",
        },
        officialDocUrl:
          "https://developer.hashicorp.com/terraform/language/manage-sensitive-data/write-only",
        officialDocTitle: "Use Temporary Write-Only Arguments",
      },
    ],
  },
  {
    id: "terraform-modules",
    code: "5",
    name: {
      en: "Terraform modules",
      es: "Módulos de Terraform",
    },
    objectives: [
      {
        id: "5a",
        title: {
          en: "Explain how Terraform sources modules",
          es: "Explicar cómo Terraform obtiene módulos desde sus orígenes",
        },
        officialDocUrl: "https://developer.hashicorp.com/terraform/language/modules",
        officialDocTitle: "Modules Overview",
      },
      {
        id: "5b",
        title: {
          en: "Describe variable scope within modules",
          es: "Describir el alcance de variables dentro de los módulos",
        },
        officialDocUrl: "https://developer.hashicorp.com/terraform/language/block/module",
        officialDocTitle: "module Block Reference",
      },
      {
        id: "5c",
        title: {
          en: "Use modules in configuration",
          es: "Usar módulos en la configuración",
        },
        officialDocUrl:
          "https://developer.hashicorp.com/terraform/language/modules/develop/composition",
        officialDocTitle: "Module Composition",
      },
      {
        id: "5d",
        title: {
          en: "Manage module versions",
          es: "Gestionar versiones de módulos",
        },
        officialDocUrl:
          "https://developer.hashicorp.com/terraform/language/modules/configuration",
        officialDocTitle: "Use Modules in Your Configuration",
      },
    ],
  },
  {
    id: "state-management",
    code: "6",
    name: {
      en: "Terraform state management",
      es: "Gestión de state en Terraform",
    },
    objectives: [
      {
        id: "6a",
        title: {
          en: "Describe the local backend",
          es: "Describir el backend local",
        },
        officialDocUrl: "https://developer.hashicorp.com/terraform/language/backend/local",
        officialDocTitle: "Backend Type: local",
      },
      {
        id: "6b",
        title: {
          en: "Describe state locking",
          es: "Describir el state locking",
        },
        officialDocUrl: "https://developer.hashicorp.com/terraform/language/state/locking",
        officialDocTitle: "State: Locking",
      },
      {
        id: "6c",
        title: {
          en: "Configure remote state using the backend block",
          es: "Configurar state remoto usando el bloque backend",
        },
        officialDocUrl: "https://developer.hashicorp.com/terraform/language/backend",
        officialDocTitle: "Backend Block Configuration Overview",
      },
      {
        id: "6d",
        title: {
          en: "Manage resource drift and refactor state (refresh-only, moved, removed)",
          es: "Gestionar drift de recursos y refactorizar state (refresh-only, moved, removed)",
        },
        officialDocUrl: "https://developer.hashicorp.com/terraform/language/block/removed",
        officialDocTitle: "removed Block Reference",
      },
    ],
  },
  {
    id: "maintain-infrastructure",
    code: "7",
    name: {
      en: "Maintain infrastructure with Terraform",
      es: "Mantener infraestructura con Terraform",
    },
    objectives: [
      {
        id: "7a",
        title: {
          en: "Import existing infrastructure into your Terraform workspace",
          es: "Importar infraestructura existente a tu workspace de Terraform",
        },
        officialDocUrl: "https://developer.hashicorp.com/terraform/language/block/import",
        officialDocTitle: "import Block Reference",
      },
      {
        id: "7b",
        title: {
          en: "Use the CLI to inspect state",
          es: "Usar la CLI para inspeccionar el state",
        },
        officialDocUrl: "https://developer.hashicorp.com/terraform/cli/commands/state",
        officialDocTitle: "Command: terraform state",
      },
      {
        id: "7c",
        title: {
          en: "Describe when and how to use verbose logging",
          es: "Describir cuándo y cómo usar logging detallado",
        },
        officialDocUrl: "https://developer.hashicorp.com/terraform/internals/debugging",
        officialDocTitle: "Enable Logs to Debug Terraform",
      },
    ],
  },
  {
    id: "hcp-terraform",
    code: "8",
    name: {
      en: "HCP Terraform",
      es: "HCP Terraform",
    },
    objectives: [
      {
        id: "8a",
        title: {
          en: "Use HCP Terraform to create infrastructure",
          es: "Usar HCP Terraform para crear infraestructura",
        },
        officialDocUrl: "https://developer.hashicorp.com/terraform/cloud-docs/workspaces",
        officialDocTitle: "HCP Terraform Workspaces",
      },
      {
        id: "8b",
        title: {
          en: "Describe HCP Terraform collaboration and governance features",
          es: "Describir las capacidades de colaboración y gobernanza de HCP Terraform",
        },
        officialDocUrl: "https://developer.hashicorp.com/terraform/cloud-docs/policy-enforcement",
        officialDocTitle: "Policy Enforcement Overview",
      },
      {
        id: "8c",
        title: {
          en: "Describe how to organize and use HCP Terraform workspaces and projects",
          es: "Describir cómo organizar y usar workspaces y projects en HCP Terraform",
        },
        officialDocUrl:
          "https://developer.hashicorp.com/terraform/cloud-docs/workspaces/settings/run-triggers",
        officialDocTitle: "HCP Terraform Run Triggers",
      },
      {
        id: "8d",
        title: {
          en: "Configure and use HCP Terraform integration",
          es: "Configurar y usar la integración con HCP Terraform",
        },
        officialDocUrl:
          "https://developer.hashicorp.com/terraform/cloud-docs/workspaces/run/cli",
        officialDocTitle: "CLI-Driven Remote Run Workflow for HCP Terraform",
      },
    ],
  },
];
