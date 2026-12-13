# EstacionaAí — Aplicativo Mobile (Beta TCC)

Aplicativo mobile desenvolvido em **React Native + Expo** como versão **Beta** para a apresentação do **Trabalho de Conclusão de Curso (TCC)** do curso **Técnico em Desenvolvimento de Sistemas** da instituição **SENAI Suíço-Brasileira "Paulo Ernesto Tolle"**.

O **EstacionaAí** é uma plataforma colaborativa de mobilidade urbana que conecta motoristas em busca de vagas seguras a proprietários que desejam rentabilizar garagens residenciais ou comerciais ociosas, oferecendo busca geolocalizada em tempo real, reservas por hora ou diária, pagamentos via Pix, chat instantâneo e sistema mútuo de avaliações.

---

## Sumário

- [Contexto Acadêmico](#contexto-acadêmico)
- [Funcionalidades Principais](#funcionalidades-principais)
- [Stack Tecnológica](#stack-tecnológica)
- [Arquitetura e Decisões Técnicas](#arquitetura-e-decisões-técnicas)
- [Estrutura de Diretórios](#estrutura-de-diretórios)
- [Comunicação com o Backend e Tempo Real](#comunicação-com-o-backend-e-tempo-real)
- [Configuração da Google Cloud API (Mapas e Geocodificação)](#configuração-da-google-cloud-api-mapas-e-geocodificação)
- [Como Executar o Projeto](#como-executar-o-projeto)

---

## Contexto Acadêmico

- **Projeto:** EstacionaAí (Cliente Mobile — Versão Beta `v1.1.2`)
- **Finalidade:** Apresentação de Banca de TCC
- **Curso:** Técnico em Desenvolvimento de Sistemas
- **Instituição:** SENAI Suíço-Brasileira "Paulo Ernesto Tolle"

---

## Funcionalidades Principais

- **Autenticação e Segurança:** Cadastro de usuários com máscara e validação de telefone brasileiro (`+55`), login com persistência segura de sessão e fluxo completo de recuperação de senha em duas etapas (envio de código de 6 dígitos por e-mail e redefinição).
- **Mapa Interativo e Descoberta:** Integração com `react-native-maps` (Google Maps), geolocalização via GPS (`expo-location`), busca com autocomplete de endereços (Google Places API) e garagens locais, além de filtros por raio de busca (0,5 km a 5 km), preço máximo por hora e ordenação por proximidade.
- **Gestão de Garagens (Anfitrião):** Cadastro, edição e exclusão de vagas pelo próprio usuário, geocodificação automática de endereço para coordenadas (`lat/lng`), upload de foto de capa e galeria de imagens (`multipart/form-data`) e definição de tarifas por hora e/ou por dia.
- **Reservas e Veículos:** CRUD completo de veículos vinculados ao motorista e fluxo de reserva com cálculo dinâmico de valor (seletor de horas ou calendário mensal interativo para diárias) e acompanhamento por status (*Todas, Em andamento, Concluídas, Ativas*).
- **Pagamentos via Pix:** Integração de checkout com geração de QR Code e código *Copia e Cola* (`expo-clipboard`), cronômetro regressivo de expiração e modo de simulação de aprovação para demonstração em banca.
- **Chat em Tempo Real:** Salas de conversa criadas automaticamente por reserva entre motorista e proprietário, operando sobre WebSocket com protocolo STOMP e fallback automático para REST.
- **Avaliações e Notificações:** Sistema bidirecional de notas (1 a 5 estrelas) e comentários após reservas concluídas (motorista avalia garagem e proprietário avalia motorista), além de central de notificações com marcação de leitura.

---

## Stack Tecnológica

| Categoria | Tecnologias |
| :--- | :--- |
| **Core & Runtime** | React Native `0.88.1`, Expo SDK `~58.1`, React `19.3`, TypeScript `~6.0` (Strict Mode) |
| **Roteamento** | Expo Router `~58.0` (File-based routing + Typed Routes) |
| **Estado Global & Cache** | Zustand `^5.1` (Sessão/Auth), TanStack React Query `^5.107` (Server State e Cache) |
| **Formulários & Validação** | React Hook Form `^7.92`, Zod `^4.6`, `@hookform/resolvers` |
| **Estilização & UI** | Styled Components `^6.6`, Google Fonts (*Space Grotesk* & *Google Sans*), `@expo/vector-icons` |
| **Rede & Tempo Real** | Axios `^1.21`, WebSocket nativo + Protocolo STOMP (`@stomp/stompjs`) |
| **Mapas & Recursos Nativos** | `react-native-maps`, `expo-location`, `expo-secure-store`, `expo-image-picker`, `expo-clipboard` |
| **Build & Deploy** | EAS Build & EAS Update (Perfis *development*, *preview* APK e *production*) |

---

## Arquitetura e Decisões Técnicas

A organização do código segue princípios de **Clean Architecture** adaptados ao ecossistema React Native, priorizando manutenibilidade, previsibilidade de dados e baixo acoplamento entre interface e regras de negócio.

### 1. Separação entre `app/`, `src/screens/` e `src/features/`
- **`app/` (Camada de Roteamento):** Contém exclusivamente a declaração de rotas do Expo Router e layouts de grupo (`(auth)` e `(main)`). Os arquivos apenas reexportam as telas, mantendo a árvore de navegação limpa e desacoplada da implementação visual.
- **`src/screens/` (Camada de Apresentação):** Responsável pela UI, interações visuais, estados locais de tela e estilos isolados em arquivos `*.styles.ts` com `styled-components`. As telas não conhecem detalhes de endpoints HTTP.
- **`src/features/` (Camada de Domínio):** Organizada por contexto de negócio (`auth`, `bookings`, `chat`, `garages`, `notifications`, `payments`, `reviews`, `users`, `vehicles`). Cada feature encapsula seus próprios `types`, `schemas`, `services` e `hooks`, facilitando a escalabilidade e manutenção isolada de cada módulo.

### 2. Validação de Contratos com Zod + React Hook Form
O **Zod** foi adotado como única fonte de verdade para validação de entrada de dados nos formulários de login, cadastro e recuperação de senha:
- **Segurança e Consistência:** Garante que payloads inválidos (como e-mails malformados, senhas fora do intervalo de tamanho ou celulares sem DDD + 9 dígitos) sejam bloqueados antes de disparar requisições de rede.
- **Inferência Estática:** Através de `z.infer<typeof schema>`, a tipagem TypeScript dos formulários é gerada automaticamente a partir das regras de validação, eliminando duplicação de interfaces.
- **Performance:** Integrado ao `react-hook-form` via `zodResolver`, evita re-renderizações desnecessárias durante a digitação em dispositivos móveis.

### 3. Separação entre Zustand e TanStack React Query
- **Zustand (`src/stores/`):** Gerencia exclusivamente o estado global síncrono de autenticação (`token`, `user`, `isAuthenticated`, `isHydrated`), sincronizando com o armazenamento criptografado do dispositivo.
- **TanStack React Query:** Gerencia todo o estado assíncrono vindo da API (*server state*), oferecendo cache inteligente, `keepPreviousData` durante movimentações no mapa, invalidação automática de queries após mutações (ex.: aprovar pagamento atualiza reservas e notificações) e controle de estados de carregamento.

### 4. Armazenamento Seguro e Normalização de Dados
- **`expo-secure-store`:** Tokens JWT e dados de sessão são persistidos no Keychain (iOS) e Keystore (Android), evitando exposição em armazenamento plano.
- **Normalização de Endereços (`address-normalizer.ts`):** Expande abreviações comuns de logradouros brasileiros (*"Av." → "Avenida"*, *"R." → "Rua"*, *"Jd." → "Jardim"*) e remove acentuação para melhorar a precisão tanto na busca textual quanto na geocodificação.

---

## Estrutura de Diretórios

```text
estaciona-ai/
├── app/                          # Rotas e grupos de navegação (Expo Router)
│   ├── (auth)/                   # Fluxo público (login, cadastro, recuperação de senha)
│   ├── (main)/                   # Fluxo autenticado
│   │   ├── (tabs)/               # Navegação principal (Início, Reservas, Pagamento, Conversas, Perfil)
│   │   ├── booking/              # Fluxo de criação de reserva
│   │   ├── chat/[bookingId].tsx  # Sala de chat em tempo real por reserva
│   │   ├── garage/[id].tsx       # Detalhes da garagem e modal de reserva
│   │   ├── payment/              # Checkout e tela de pagamento Pix
│   │   └── notifications.tsx     # Central de notificações
│   ├── _layout.tsx               # Providers globais (QueryClient, Theme, SafeArea, Fontes)
│   └── index.tsx                 # Gatekeeper de hidratação de sessão e redirecionamento
├── src/
│   ├── @types/                   # Declarações globais de tipos (API, Assets, Env, Styled)
│   ├── components/               # Componentes reutilizáveis (BottomTabBar, Button, Input)
│   ├── config/                   # Leitura e fallback de variáveis de ambiente (env.ts)
│   ├── features/                 # Módulos de domínio (hooks, schemas, services, types)
│   ├── lib/                      # Instâncias configuradas (Axios, QueryClient)
│   ├── screens/                  # Telas e folhas de estilo (*.screen.tsx e *.styles.ts)
│   ├── storage/                  # Abstração de persistência segura (token-storage.ts)
│   ├── stores/                   # Stores globais Zustand (use-auth-store.ts)
│   ├── theme/                    # Design tokens (paleta de cores, tipografia, raios de borda)
│   └── utils/                    # Utilitários de formatação de telefone e normalização de endereços
├── app.json                      # Configurações do Expo, permissões nativas e plugins
├── eas.json                      # Perfis de build e distribuição (EAS)
├── package.json                  # Dependências e scripts do projeto
└── tsconfig.json                 # Configuração TypeScript com path aliases (@/* e @assets/*)
```

---

## Comunicação com o Backend e Tempo Real

O aplicativo consome uma API REST hospedada no **Microsoft Azure** (`https://estaciona-ai-app-dweefuc2eqckdwfn.brazilsouth-01.azurewebsites.net`) com timeout configurado de 60 segundos para lidar com *cold starts* de ambiente cloud.

### Cliente HTTP (`src/lib/axios.ts`)
- **Interceptor de Requisição:** Recupera automaticamente o token JWT via `tokenStorage.getToken()` e injeta o header `Authorization: Bearer <token>` em todas as chamadas autenticadas.
- **Logs de Diagnóstico:** Em ambiente de desenvolvimento (`__DEV__`), interceptors registram métodos, URLs, payloads e motivos nativos de falha de rede para depuração ágil.
- **Upload de Arquivos:** Serviços de usuário e garagem utilizam `FormData` com `multipart/form-data` para envio de avatar, foto de capa e galeria de imagens.

### Principais Endpoints Consumidos
- **Autenticação & Usuários:** `POST /auth/login`, `POST /users`, `POST /users/forgot-password`, `PATCH /users/reset-password`, `GET/PUT/DELETE /users/{id}`, `PATCH /users/{id}/photo`
- **Garagens:** `GET /garages/nearby`, `GET /garages/{id}`, `GET /garages/{id}/rating`, `GET /garages/owner`, `POST/PUT/DELETE /garages`, `PATCH /garages/{id}/cover-image/upload`, `POST/DELETE /garages/{id}/images`
- **Reservas & Veículos:** `GET/POST /bookings`, `PATCH /bookings/{id}/cancel`, `GET/POST/PUT/DELETE /vehicles`
- **Pagamentos & Avaliações:** `POST /payments`, `POST /payments/{id}/simulate-approval`, `POST /garages/reviews`, `POST /drivers/reviews`
- **Notificações:** `GET /notifications/user/{userId}`, `PATCH /notifications/{id}/read`

### Chat Híbrido (WebSocket STOMP + Fallback REST)
Na tela de detalhes da conversa (`chat-room-detail.screen.tsx`), o cliente estabelece uma conexão WebSocket autenticada em `/ws?token=<jwt>` utilizando frames **STOMP 1.2**:
1. Envia frame `CONNECT` com heart-beat de `10000ms` e se inscreve no tópico `/topic/room.{roomId}`.
2. Novas mensagens são enviadas via frame `SEND` para `/app/chat.send` com atualização otimista (*optimistic UI*) na cache do React Query.
3. Caso o socket desconecte ou o app vá para segundo plano (`AppState`), há reconexão automática a cada 4 segundos e fallback transparente para envio/sincronização via endpoints REST (`/chat/messages` e `/chat/rooms/{roomId}/messages`).

---

## Configuração da Google Cloud API (Mapas e Geocodificação)

Para que a renderização do mapa nativo, a busca de endereços (autocomplete) e a conversão de endereços em coordenadas funcionem corretamente, é necessário configurar um projeto no **Google Cloud Console** e gerar uma chave de API:

1. **Acesse o Console:** Entre no [Google Cloud Console](https://console.cloud.google.com/) e crie um novo projeto (ou selecione um existente) com uma conta de faturamento vinculada.
2. **Ative as APIs necessárias:** No menu **APIs e Serviços > Biblioteca**, pesquise e ative as seguintes APIs:
   - **Maps SDK for Android** (renderização do mapa nativo no Android via `react-native-maps`)
   - **Maps SDK for iOS** (renderização do mapa nativo no iOS via `react-native-maps`)
   - **Geocoding API** (conversão de endereços cadastrados em latitude/longitude e geocodificação reversa)
   - **Places API** (autocomplete de endereços na barra de pesquisa da tela inicial)
3. **Gere a Chave de API:**
   - Acesse **APIs e Serviços > Credenciais**.
   - Clique em **+ Criar credenciais > Chave de API**.
   - *(Recomendado)* Em **Restrições de API**, restrinja a chave para utilizar apenas as APIs ativadas acima.
4. **Configure no Projeto:**
   - Adicione a chave gerada na variável `EXPO_PUBLIC_GOOGLE_MAPS_API_KEY` do seu arquivo `.env` e, caso gere builds nativos, certifique-se de que ela também esteja configurada em `app.json` (`android.config.googleMaps.apiKey` / `ios.config.googleMapsApiKey`) e nos perfis do `eas.json`.

---

## Como Executar o Projeto

### Pré-requisitos
- **Node.js** (versão LTS recomendada)
- **npm** ou **yarn**
- Conta no **Google Cloud Console** com as APIs de Mapas e Geocodificação habilitadas
- Aplicativo **Expo Go** instalado no dispositivo físico ou emulador Android/iOS configurado

### Passo a Passo

1. **Instale as dependências:**
   ```bash
   npm install
   ```

2. **Configure as variáveis de ambiente:**
   Crie um arquivo `.env` na raiz do projeto (ou utilize os valores configurados em `src/config/env.ts` e `eas.json` durante o desenvolvimento):
   ```env
   EXPO_PUBLIC_API_URL=[https://estaciona-ai-app-dweefuc2eqckdwfn.brazilsouth-01.azurewebsites.net](https://estaciona-ai-app-dweefuc2eqckdwfn.brazilsouth-01.azurewebsites.net)
   EXPO_PUBLIC_GOOGLE_MAPS_API_KEY=sua_chave_do_google_cloud_console_aqui
   ```

3. **Inicie o servidor de desenvolvimento Expo:**
   ```bash
   npx expo start
   ```

4. **Execute no dispositivo ou emulador:**
   - Pressione `a` no terminal para abrir no emulador **Android** (`npm run android`).
   - Pressione `i` no terminal para abrir no simulador **iOS** (`npm run ios`).
   - Ou escaneie o QR Code exibido no terminal utilizando o aplicativo **Expo Go**.

### Gerando Build APK (EAS)
Para gerar o pacote instalável Android utilizado nas demonstrações da beta:
```bash
eas build -p android --profile preview
```

