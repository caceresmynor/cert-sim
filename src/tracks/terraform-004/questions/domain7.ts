import type { ExamQuestion } from "../../../shared/trackSchema.ts";

export const DOMAIN_7_QUESTIONS: readonly ExamQuestion[] = [
  {
    id: "TF004-D7-001",
    examSet: 1,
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
    examSet: 1,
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
  {
    id: "TF004-D7-003",
    examSet: 1,
    domainId: "maintain-infrastructure",
    objectiveId: "7b",
    type: "single-choice",
    accessTier: "free",
    officialDocUrl: "https://developer.hashicorp.com/terraform/cli/commands/state/show",
    officialDocTitle: "Command: terraform state show",
    verifiedFact: {
      en: "terraform state list enumerates resource addresses tracked in state, while terraform state show <ADDRESS> displays all recorded attributes of a single resource instance in state.",
      es: "terraform state list enumera las direcciones de recursos registradas en el state, mientras que terraform state show <ADDRESS> muestra todos los atributos almacenados de una sola instancia de recurso en el state.",
    },
    prompt: {
      en: "You want to inspect all stored attributes of a single resource `module.network.aws_vpc.main` from the current remote state without downloading or editing the raw JSON state file. Which command should you run?",
      es: "Quieres inspeccionar todos los atributos almacenados de un único recurso `module.network.aws_vpc.main` desde el state remoto actual sin descargar ni editar el archivo JSON completo. ¿Qué comando debes ejecutar?",
    },
    options: [
      {
        id: "a",
        text: {
          en: "terraform state show module.network.aws_vpc.main",
          es: "terraform state show module.network.aws_vpc.main",
        },
      },
      {
        id: "b",
        text: {
          en: "terraform state list module.network.aws_vpc.main",
          es: "terraform state list module.network.aws_vpc.main",
        },
      },
      {
        id: "c",
        text: {
          en: "terraform output module.network.aws_vpc.main",
          es: "terraform output module.network.aws_vpc.main",
        },
      },
      {
        id: "d",
        text: {
          en: "terraform validate module.network.aws_vpc.main",
          es: "terraform validate module.network.aws_vpc.main",
        },
      },
    ],
    correctOptionIds: ["a"],
    explanation: {
      en: "Option A is correct: `terraform state show <ADDRESS>` prints the full human-readable attributes of a single resource instance directly from the configured backend (local or remote). Option B is incorrect because `terraform state list` only prints matching resource addresses, not their attributes. Option C is incorrect because `terraform output` only reads declared root module outputs. Option D is incorrect because `terraform validate` validates HCL syntax and does not inspect state.",
      es: "La opción A es correcta: `terraform state show <ADDRESS>` imprime en formato legible todos los atributos de una instancia de recurso directamente desde el backend configurado (local o remoto). La opción B es incorrecta porque `terraform state list` únicamente lista las direcciones coincidentes, no sus atributos. La opción C es incorrecta porque `terraform output` solo consulta outputs declarados en el módulo raíz. La opción D es incorrecta porque `terraform validate` verifica sintaxis HCL y no inspecciona el state.",
    },
  },
  {
    id: "TF004-D7-004",
    examSet: 1,
    domainId: "maintain-infrastructure",
    objectiveId: "7b",
    type: "single-choice",
    accessTier: "free",
    officialDocUrl: "https://developer.hashicorp.com/terraform/cli/commands/apply",
    officialDocTitle: "Command: terraform apply (-replace)",
    verifiedFact: {
      en: "To force Terraform to replace a specific degraded resource instance, HashiCorp recommends passing -replace=<ADDRESS> to terraform plan or terraform apply instead of the deprecated terraform taint command.",
      es: "Para forzar a Terraform a reemplazar una instancia de recurso degradada, HashiCorp recomienda pasar -replace=<ADDRESS> a terraform plan o terraform apply en lugar del comando obsoleto terraform taint.",
    },
    prompt: {
      en: "A single EC2 instance `aws_instance.worker[1]` has become unhealthy even though its HCL configuration has not changed. What is the recommended Terraform 1.12 command to force replacing only that instance during a reviewable plan/apply?",
      es: "Una sola instancia EC2 `aws_instance.worker[1]` ha quedado en mal estado aunque su configuración HCL no ha cambiado. ¿Cuál es el comando recomendado en Terraform 1.12 para forzar el reemplazo únicamente de esa instancia en un flujo plan/apply revisable?",
    },
    options: [
      {
        id: "a",
        text: {
          en: "terraform apply -replace=\"aws_instance.worker[1]\"",
          es: "terraform apply -replace=\"aws_instance.worker[1]\"",
        },
      },
      {
        id: "b",
        text: {
          en: "terraform state rm \"aws_instance.worker[1]\"",
          es: "terraform state rm \"aws_instance.worker[1]\"",
        },
      },
      {
        id: "c",
        text: {
          en: "terraform refresh -target=\"aws_instance.worker[1]\"",
          es: "terraform refresh -target=\"aws_instance.worker[1]\"",
        },
      },
      {
        id: "d",
        text: {
          en: "terraform destroy -auto-approve",
          es: "terraform destroy -auto-approve",
        },
      },
    ],
    correctOptionIds: ["a"],
    explanation: {
      en: "Option A is correct: `terraform apply -replace=\"aws_instance.worker[1]\"` (or `terraform plan -replace=...`) is the modern replacement for `terraform taint`; it shows the planned replacement cleanly without mutating state ahead of time. Option B is incorrect because `terraform state rm` forgets the instance from state without destroying the unhealthy EC2 instance. Option C is incorrect because refreshing does not recreate an instance. Option D is incorrect because `terraform destroy -auto-approve` tears down the entire workspace.",
      es: "La opción A es correcta: `terraform apply -replace=\"aws_instance.worker[1]\"` (o `terraform plan -replace=...`) es el mecanismo moderno que sustituye a `terraform taint`; muestra el reemplazo en el plan sin alterar el state por adelantado. La opción B es incorrecta porque `terraform state rm` elimina la referencia del state sin destruir la instancia EC2 afectada. La opción C es incorrecta porque refrescar no recrea una instancia. La opción D es incorrecta porque `terraform destroy -auto-approve` destruye todo el workspace.",
    },
  },
  {
    id: "TF004-D7-005",
    examSet: 1,
    domainId: "maintain-infrastructure",
    objectiveId: "7b",
    type: "true-false",
    accessTier: "free",
    officialDocUrl: "https://developer.hashicorp.com/terraform/cli/commands/show",
    officialDocTitle: "Command: terraform show",
    verifiedFact: {
      en: "When using terraform show -json on a state or plan file, Terraform outputs any sensitive values stored in state or plan in plain text.",
      es: "Al ejecutar terraform show -json sobre un archivo de state o de plan, Terraform muestra en texto plano cualquier valor sensible almacenado en el state o en el plan.",
    },
    prompt: {
      en: "Running `terraform show -json` automatically redacts all sensitive resource attributes stored in state so the JSON output can be safely posted to public logs.",
      es: "Ejecutar `terraform show -json` oculta automáticamente todos los atributos sensibles almacenados en el state para que la salida JSON pueda publicarse de forma segura en logs públicos.",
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
      en: "The correct answer is False. The official `terraform show` documentation explicitly warns that `terraform show -json` displays sensitive values stored in state or plan files in plain text for machine consumption. Never expose `terraform show -json` output in untrusted or public logs; use ephemeral values and write-only arguments to keep secrets out of state altogether. True is incorrect because `-json` does not redact stored sensitive values.",
      es: "La respuesta correcta es Falso: la documentación oficial de `terraform show` advierte explícitamente que `terraform show -json` muestra en texto plano los valores sensibles almacenados en archivos de state o plan para consumo automatizado. Nunca debe publicarse esa salida en logs públicos; para evitar que secretos entren en el state se deben usar valores ephemeral y argumentos write-only. La afirmación es falsa porque `-json` no redacta los valores sensibles almacenados.",
    },
  },
  {
    id: "TF004-D7-006",
    examSet: 1,
    domainId: "maintain-infrastructure",
    objectiveId: "7b",
    type: "single-choice",
    accessTier: "free",
    officialDocUrl: "https://developer.hashicorp.com/terraform/cli/commands/state/rm",
    officialDocTitle: "Command: terraform state rm",
    verifiedFact: {
      en: "terraform state rm removes one or more resource instances from Terraform state so Terraform stops managing them, without destroying the real remote infrastructure objects.",
      es: "terraform state rm elimina una o más instancias de recursos del state de Terraform para que Terraform deje de gestionarlas, sin destruir los objetos remotos reales en la infraestructura.",
    },
    prompt: {
      en: "You run `terraform state rm aws_iam_role.legacy_audit` from the CLI. What happens to the actual IAM role in AWS?",
      es: "Ejecutas `terraform state rm aws_iam_role.legacy_audit` desde la CLI. ¿Qué sucede con el rol de IAM real en AWS?",
    },
    options: [
      {
        id: "a",
        text: {
          en: "The IAM role remains intact in AWS, while Terraform removes its binding from state and stops managing it.",
          es: "El rol de IAM permanece intacto en AWS, mientras Terraform elimina su vínculo del state y deja de gestionarlo.",
        },
      },
      {
        id: "b",
        text: {
          en: "Terraform immediately deletes the IAM role in AWS and removes its HCL block from `main.tf`.",
          es: "Terraform elimina inmediatamente el rol de IAM en AWS y borra su bloque HCL de `main.tf`.",
        },
      },
      {
        id: "c",
        text: {
          en: "Terraform marks the IAM role as tainted so the next apply recreates it.",
          es: "Terraform marca el rol de IAM como tainted para que el próximo apply lo recree.",
        },
      },
      {
        id: "d",
        text: {
          en: "Terraform disables the IAM role in AWS temporarily until `terraform apply` runs again.",
          es: "Terraform deshabilita temporalmente el rol de IAM en AWS hasta que `terraform apply` vuelva a ejecutarse.",
        },
      },
    ],
    correctOptionIds: ["a"],
    explanation: {
      en: "Option A is correct: `terraform state rm` forgets the resource address from Terraform state without calling the cloud provider to destroy the real object (and note that if you leave the `resource` block in HCL, the next apply will attempt to create a new role). Option B is incorrect because `state rm` neither deletes real infrastructure nor edits `.tf` files. Option C describes forcing replacement (`-replace`), not `state rm`. Option D is incorrect because `state rm` makes no cloud API mutations.",
      es: "La opción A es correcta: `terraform state rm` elimina la dirección del recurso del state sin llamar al proveedor cloud para destruir el objeto real (si dejas el bloque `resource` en HCL, el próximo apply intentará crear uno nuevo). La opción B es incorrecta porque `state rm` no borra infraestructura real ni edita archivos `.tf`. La opción C describe forzar reemplazo (`-replace`), no `state rm`. La opción D es incorrecta porque `state rm` no modifica recursos en la nube.",
    },
  },
  {
    id: "TF004-D7-007",
    examSet: 1,
    domainId: "maintain-infrastructure",
    objectiveId: "7a",
    type: "true-false",
    accessTier: "free",
    officialDocUrl: "https://developer.hashicorp.com/terraform/cli/commands/import",
    officialDocTitle: "Command: terraform import",
    verifiedFact: {
      en: "Unlike the declarative import block, the CLI command terraform import immediately modifies state upon execution and does not generate HCL resource configuration.",
      es: "A diferencia del bloque declarativo import, el comando CLI terraform import modifica el state inmediatamente al ejecutarse y no genera configuración HCL del recurso.",
    },
    prompt: {
      en: "Running the legacy CLI command `terraform import <ADDRESS> <ID>` automatically writes the corresponding `resource` HCL block into your `.tf` files before modifying state.",
      es: "Ejecutar el comando CLI clásico `terraform import <ADDRESS> <ID>` escribe automáticamente el bloque `resource` HCL correspondiente en tus archivos `.tf` antes de modificar el state.",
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
      en: "The correct answer is False. The CLI `terraform import` command updates state immediately and requires you to write the matching `resource` block manually; it never generates HCL configuration. To preview imports during `terraform plan` and optionally generate starter HCL (`-generate-config-out`), you must use a declarative `import` block instead. True is incorrect because CLI `terraform import` does not generate `.tf` configuration.",
      es: "La respuesta correcta es Falso: el comando CLI `terraform import` actualiza el state inmediatamente y exige escribir manualmente el bloque `resource` correspondiente; nunca genera configuración HCL. Para previsualizar importaciones en `terraform plan` y generar HCL inicial (`-generate-config-out`) debe utilizarse el bloque declarativo `import`. La afirmación es falsa porque el comando CLI `terraform import` no genera archivos `.tf`.",
    },
  },
];
