import type { ExamQuestion } from "../../../shared/trackSchema.ts";

export const DOMAIN_1_QUESTIONS: readonly ExamQuestion[] = [
  {
    id: "TF004-D1-001",
    examSet: 1,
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
      en: "The correct answer is False. Terraform uses a declarative model where you define the target end state rather than step-by-step procedural instructions. Terraform builds a dependency graph from resource references and explicit depends_on arguments, then processes independent resources in parallel. True is incorrect because block order in .tf files does not dictate execution order.",
      es: "La respuesta correcta es Falso: Terraform utiliza un modelo declarativo en el que defines el estado final deseado en lugar de instrucciones procedurales paso a paso. Terraform construye un grafo de dependencias a partir de referencias entre recursos y argumentos depends_on explícitos, y procesa en paralelo los recursos independientes. La afirmación es falsa porque el orden de los bloques en los archivos .tf no determina el orden de ejecución.",
    },
  },
  {
    id: "TF004-D1-002",
    examSet: 1,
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
  {
    id: "TF004-D1-003",
    examSet: 1,
    domainId: "iac-concepts",
    objectiveId: "1b",
    type: "multiple-select",
    accessTier: "free",
    officialDocUrl: "https://developer.hashicorp.com/terraform/intro",
    officialDocTitle: "What is Terraform?",
    verifiedFact: {
      en: "Infrastructure as Code (IaC) with Terraform enables versioning infrastructure in a VCS, previewing execution plans before applying changes, and standardizing repeatable deployments through reusable modules.",
      es: "Infrastructure as Code (IaC) con Terraform permite versionar la infraestructura en un VCS, previsualizar planes de ejecución antes de aplicar cambios y estandarizar despliegues repetibles mediante módulos reutilizables.",
    },
    prompt: {
      en: "Which TWO benefits directly result from adopting Infrastructure as Code (IaC) patterns with Terraform?",
      es: "¿Cuáles DOS beneficios se obtienen directamente al adoptar patrones de Infrastructure as Code (IaC) con Terraform?",
    },
    options: [
      {
        id: "a",
        text: {
          en: "Infrastructure definitions can be stored in version control, reviewed in pull requests, and reproduced consistently across environments.",
          es: "Las definiciones de infraestructura pueden almacenarse en control de versiones, revisarse en pull requests y reproducirse de forma consistente entre entornos.",
        },
      },
      {
        id: "b",
        text: {
          en: "Terraform previews proposed create, update, and destroy actions in an execution plan before modifying real infrastructure.",
          es: "Terraform previsualiza las acciones propuestas de creación, actualización y destrucción en un plan de ejecución antes de modificar la infraestructura real.",
        },
      },
      {
        id: "c",
        text: {
          en: "Cloud provider APIs no longer require authentication credentials once infrastructure is defined in HCL.",
          es: "Las APIs de los proveedores cloud dejan de requerir credenciales de autenticación una vez que la infraestructura se define en HCL.",
        },
      },
      {
        id: "d",
        text: {
          en: "Terraform eliminates the need for a state file because it infers every historical change directly from Git commit messages.",
          es: "Terraform elimina la necesidad de un archivo de state porque deduce cada cambio histórico directamente de los mensajes de commit de Git.",
        },
      },
    ],
    correctOptionIds: ["a", "b"],
    explanation: {
      en: "Options A and B are correct: storing HCL in version control gives teams auditability, peer review, and repeatable environments, while Terraform's plan stage lets operators inspect changes before applying them. Option C is incorrect because providers still require valid API credentials. Option D is incorrect because Terraform relies on state—not Git commit history—to map configuration to real remote objects.",
      es: "Las opciones A y B son correctas: almacenar HCL en control de versiones aporta trazabilidad, revisión por pares y entornos repetibles, mientras que la etapa de plan permite inspeccionar los cambios antes de aplicarlos. La opción C es incorrecta porque los providers siguen requiriendo credenciales válidas de API. La opción D es incorrecta porque Terraform depende del state —y no del historial de commits de Git— para mapear la configuración con los objetos remotos reales.",
    },
  },
  {
    id: "TF004-D1-004",
    examSet: 1,
    domainId: "iac-concepts",
    objectiveId: "1a",
    type: "single-choice",
    accessTier: "free",
    officialDocUrl: "https://developer.hashicorp.com/terraform/intro",
    officialDocTitle: "What is Terraform?",
    verifiedFact: {
      en: "Unlike procedural scripts that execute imperative step-by-step instructions, Terraform is declarative and idempotent: running apply repeatedly converges infrastructure toward the declared desired state.",
      es: "A diferencia de los scripts procedurales que ejecutan instrucciones imperativas paso a paso, Terraform es declarativo e idempotente: ejecutar apply repetidamente converge la infraestructura hacia el estado deseado declarado.",
    },
    prompt: {
      en: "A team compares a Bash provisioning script with Terraform. What is the fundamental difference between a procedural script and Terraform's declarative IaC model?",
      es: "Un equipo compara un script de aprovisionamiento en Bash con Terraform. ¿Cuál es la diferencia fundamental entre un script procedural y el modelo declarativo de IaC de Terraform?",
    },
    options: [
      {
        id: "a",
        text: {
          en: "A procedural script specifies step-by-step commands to reach a state, whereas Terraform declares the desired end state and computes the required actions against current state.",
          es: "Un script procedural especifica comandos paso a paso para alcanzar un estado, mientras que Terraform declara el estado final deseado y calcula las acciones necesarias frente al state actual.",
        },
      },
      {
        id: "b",
        text: {
          en: "Terraform can only provision compute instances, whereas procedural scripts are required for DNS and SaaS configuration.",
          es: "Terraform solo puede aprovisionar instancias de cómputo, mientras que los scripts procedurales son obligatorios para DNS y configuraciones SaaS.",
        },
      },
      {
        id: "c",
        text: {
          en: "Procedural scripts automatically maintain a dependency graph for parallel provisioning, whereas Terraform always executes one resource at a time.",
          es: "Los scripts procedurales mantienen automáticamente un grafo de dependencias para aprovisionamiento paralelo, mientras que Terraform siempre ejecuta un recurso a la vez.",
        },
      },
      {
        id: "d",
        text: {
          en: "Terraform configurations are compiled into cloud-specific shell scripts before they can run.",
          es: "Las configuraciones de Terraform se compilan en scripts de shell específicos de cada nube antes de poder ejecutarse.",
        },
      },
    ],
    correctOptionIds: ["a"],
    explanation: {
      en: "Option A is correct: declarative HCL describes what the final infrastructure should look like, and Terraform compares desired configuration with state to compute minimal create/update/destroy actions. Option B is incorrect because Terraform manages both low-level infrastructure and high-level resources such as DNS entries and SaaS features via providers. Option C is reversed—Terraform builds the resource graph and parallelizes non-dependent operations. Option D is incorrect because Terraform communicates directly with provider plugins via RPC, not by compiling shell scripts.",
      es: "La opción A es correcta: el enfoque declarativo en HCL describe cómo debe quedar la infraestructura final, y Terraform compara la configuración deseada con el state para calcular las acciones mínimas de creación, actualización o destrucción. La opción B es incorrecta porque Terraform gestiona tanto infraestructura de bajo nivel como componentes de alto nivel (DNS, SaaS) mediante providers. La opción C está invertida: es Terraform quien construye el grafo de recursos y paraleliza operaciones independientes. La opción D es incorrecta porque Terraform se comunica con plugins de provider vía RPC, no compilando scripts de shell.",
    },
  },
  {
    id: "TF004-D1-005",
    examSet: 1,
    domainId: "iac-concepts",
    objectiveId: "1b",
    type: "true-false",
    accessTier: "free",
    officialDocUrl: "https://developer.hashicorp.com/terraform/intro/terraform-editions",
    officialDocTitle: "Terraform Editions",
    verifiedFact: {
      en: "Terraform Community Edition lets teams adopt IaC with HCL, manage configuration, plugins, infrastructure, and state, and use or publish public modules without requiring a paid license.",
      es: "Terraform Community Edition permite adoptar IaC con HCL, gestionar configuración, plugins, infraestructura y state, y usar o publicar módulos públicos sin requerir una licencia de pago.",
    },
    prompt: {
      en: "You must purchase Terraform Enterprise or a paid HCP Terraform plan before you can manage multi-cloud resources or consume public modules from the Terraform Registry.",
      es: "Debes adquirir Terraform Enterprise o un plan de pago de HCP Terraform para poder gestionar recursos multi-cloud o consumir módulos públicos del Terraform Registry.",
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
      en: "The correct answer is False. Terraform Community Edition supports provisioning across any cloud provider using public providers and public Terraform Registry modules, and HCP Terraform also offers a free tier for small teams. Paid HCP Terraform plans and Terraform Enterprise add advanced collaboration, governance, private hosting, and compliance features. True is incorrect because core multi-cloud IaC and public module usage do not require a paid edition.",
      es: "La respuesta correcta es Falso: Terraform Community Edition permite aprovisionar infraestructura en cualquier proveedor cloud usando providers y módulos públicos del Terraform Registry, y HCP Terraform también dispone de un nivel gratuito para equipos pequeños. Los planes de pago y Terraform Enterprise agregan capacidades avanzadas de colaboración, gobernanza, despliegue privado y cumplimiento. La afirmación es falsa porque el uso multi-cloud y los módulos públicos no requieren una edición de pago.",
    },
  },
  {
    id: "TF004-D1-006",
    examSet: 1,
    domainId: "iac-concepts",
    objectiveId: "1b",
    type: "single-choice",
    accessTier: "free",
    officialDocUrl: "https://developer.hashicorp.com/terraform/intro",
    officialDocTitle: "What is Terraform?",
    verifiedFact: {
      en: "Adopting immutable infrastructure patterns with IaC reduces configuration drift by replacing outdated instances with newly provisioned resources built from versioned definitions instead of patching servers manually in place.",
      es: "Adoptar patrones de infraestructura inmutable con IaC reduce el drift de configuración al reemplazar instancias desactualizadas por recursos nuevos creados desde definiciones versionadas en lugar de parchear servidores manualmente en sitio.",
    },
    prompt: {
      en: "How does an immutable infrastructure pattern managed with IaC reduce configuration drift across production servers?",
      es: "¿Cómo reduce el drift de configuración en servidores de producción un patrón de infraestructura inmutable gestionado con IaC?",
    },
    options: [
      {
        id: "a",
        text: {
          en: "Instead of modifying running servers manually over SSH, teams update versioned definitions and replace instances with freshly provisioned ones.",
          es: "En lugar de modificar servidores en ejecución manualmente por SSH, los equipos actualizan definiciones versionadas y reemplazan las instancias por otras recién aprovisionadas.",
        },
      },
      {
        id: "b",
        text: {
          en: "It locks the operating system kernel so no software updates can ever be deployed again.",
          es: "Bloquea el kernel del sistema operativo para que nunca más puedan desplegarse actualizaciones de software.",
        },
      },
      {
        id: "c",
        text: {
          en: "It requires operators to run manual ad-hoc hotfixes on every node after each deployment.",
          es: "Exige que los operadores apliquen correcciones manuales ad-hoc en cada nodo después de cada despliegue.",
        },
      },
      {
        id: "d",
        text: {
          en: "It stores live server memory snapshots inside `.tf` configuration files.",
          es: "Almacena instantáneas de memoria de los servidores activos dentro de los archivos de configuración `.tf`.",
        },
      },
    ],
    correctOptionIds: ["a"],
    explanation: {
      en: "Option A is correct: immutable infrastructure replaces modified components from version-controlled definitions rather than mutating running servers in place, preventing snowflake servers and reducing configuration drift. Option B is incorrect because updates are still deployed by building and replacing instances. Option C describes mutable manual patching, which causes drift. Option D is incorrect because `.tf` files store declarative configuration, never runtime memory snapshots.",
      es: "La opción A es correcta: la infraestructura inmutable reemplaza componentes modificados a partir de definiciones versionadas en lugar de mutar servidores activos en sitio, evitando servidores únicos e inconsistentes y reduciendo el drift. La opción B es incorrecta porque las actualizaciones siguen desplegándose mediante el reemplazo de instancias. La opción C describe parcheo manual mutable, que justamente provoca drift. La opción D es incorrecta porque los archivos `.tf` contienen configuración declarativa, nunca volcados de memoria.",
    },
  },
  {
    id: "TF004-D1-007",
    examSet: 1,
    domainId: "iac-concepts",
    objectiveId: "1c",
    type: "true-false",
    accessTier: "free",
    officialDocUrl: "https://developer.hashicorp.com/terraform/intro",
    officialDocTitle: "What is Terraform? — Multi-Provider Workflows",
    verifiedFact: {
      en: "A single Terraform configuration can combine multiple providers and pass exported attributes from one provider's resource as input arguments to another provider's resource, automatically ordering creation through the dependency graph.",
      es: "Una sola configuración de Terraform puede combinar múltiples providers y pasar atributos exportados de un recurso de un provider como argumentos de entrada a un recurso de otro provider, ordenando automáticamente la creación mediante el grafo de dependencias.",
    },
    prompt: {
      en: "Within a single Terraform root module, a DNS record managed by a Cloudflare provider can directly reference the public IP address attribute of an `aws_instance` resource managed by the AWS provider.",
      es: "Dentro de un único módulo raíz de Terraform, un registro DNS gestionado por un provider de Cloudflare puede referenciar directamente el atributo de dirección IP pública de un recurso `aws_instance` gestionado por el provider de AWS.",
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
      en: "The correct answer is True. Terraform can orchestrate resources from multiple providers in the same configuration and resolve cross-provider references (for example, passing `aws_instance.web.public_ip` to a DNS provider resource) so the compute instance is created before the DNS record. False is incorrect because cross-provider composition is one of Terraform's core multi-cloud strengths.",
      es: "La respuesta correcta es Verdadero: Terraform puede orquestar recursos de múltiples providers dentro de la misma configuración y resolver referencias entre providers (por ejemplo, pasar `aws_instance.web.public_ip` a un recurso DNS) para crear la instancia antes del registro DNS. La afirmación no es falsa porque la composición entre providers es una de las fortalezas centrales multi-cloud de Terraform.",
    },
  },
];
