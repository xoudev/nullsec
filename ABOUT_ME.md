# Jordan Turnaco (xoudev)

> Single source of truth for the site and compiled CVs lives in [`profile.ts`](./profile.ts), [`content/work.ts`](./content/work.ts), [`content/toolkit.ts`](./content/toolkit.ts), [`content/clearances.ts`](./content/clearances.ts), and [`content/dispatches.ts`](./content/dispatches.ts). Keep this summary aligned with those modules and never commit personal phone numbers or private site identifiers.

## Positioning

- **Primary target**: Security Engineering & DevSecOps (container hardening, CI/CD security gates, cloud IaC, secretless OIDC, AppSec, Kubernetes ramp-up)
- **Secondary foundation**: GRC & ISMS governance (ISO 27001 PMO, EBIOS RM, NIS2, operational vulnerability management)
- **Current role**: ISMS Apprentice & ISO 27001 PMO at Arvato (Oct 2025 to Sept 2028; 4 sites, 300+ employees)
- **Certifications**: CSNA (Stormshield Network Administrator, obtained Mar 2026, 80%); roadmap targets: AZ-104, SC-500, CKA
- **Education**: Mastère Expert Cybersécurité (Offensive / Defensive, RNCP 42345) at Guardia Cybersecurity School (2026 to 2028), following Bachelor Cybersecurity at Guardia (2025 to 2026) and two years of DevOps / Systems / Networks at EPSI (2023 to 2025)
- **Location**: Paris, France
- **Availability**: Full-time from Sept 2028

## Flagship Public Engineering Repositories

- **Hardened Flask App** (`https://github.com/xoudev/hardened-flask-app`): Ephemeral PostgreSQL credentials (1h TTL, SELECT-only) from HashiCorp Vault, Chainguard digest-pinned multi-stage image, non-root read-only container with `cap_drop: ALL` and custom seccomp, 5-job DevSecOps CI (Gitleaks, Hadolint, Trivy, Ruff, Pytest, Semgrep, Compose integration, OWASP ZAP DAST).
- **Hardened Azure Infrastructure** (`https://github.com/xoudev/hardened-azure-infrastructure`): Terraform 1.17 on Azure with GitHub-to-Entra ID OIDC federation (zero static secrets), Entra-authenticated remote state, private PostgreSQL Flexible Server with delegated subnet and private DNS, Key Vault default-deny firewall, split ephemeral/self-hosted CI/CD runners.

## Public Contact

- Portfolio: https://nullsec.fr
- Email: jordan.turnaco.pro@gmail.com
- GitHub: https://github.com/xoudev
- LinkedIn: https://www.linkedin.com/in/jordan-turnaco
