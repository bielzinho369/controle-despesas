# 💰 Controle de Despesas com Firebase

Um aplicativo web moderno para gerenciar suas despesas pessoais, com sincronização em tempo real via Firebase.

## ✨ Funcionalidades

- 🔐 **Autenticação Segura** - Login/Registro com Firebase
- 📝 **Gerenciar Despesas** - Adicionar, visualizar e deletar despesas
- 📊 **Gráficos Inteligentes** - Pizza chart mostrando gastos por categoria
- 🔍 **Filtros Avançados** - Filtre por categoria e período
- ☁️ **Sincronização em Nuvem** - Todos os dados salvos no Firebase
- 📱 **Responsivo** - Funciona em desktop e mobile
- 📈 **Dashboard** - Resumo com total de gastos, ticket médio e categoria maior

## 🛠️ Tecnologias

- **React 18** - Framework UI
- **Firebase** - Autenticação e Banco de Dados em tempo real
- **Recharts** - Gráficos interativos
- **Lucide Icons** - Ícones modernos

## 🚀 Instalação Rápida

### Pré-requisitos
- Node.js 14+ instalado
- npm ou yarn

### Passos

1. **Clone ou copie os arquivos do projeto**
   ```bash
   mkdir controle-despesas
   cd controle-despesas
   ```

2. **Instale as dependências**
   ```bash
   npm install
   ```

3. **Inicie o servidor de desenvolvimento**
   ```bash
   npm start
   ```

4. **Abra no navegador**
   ```
   http://localhost:3000
   ```

## 📖 Como Usar

### 1. Criar Conta
- Clique em "Criar nova conta"
- Insira um email e senha
- Confirme

### 2. Adicionar Despesa
- Preencha descrição (ex: "Café")
- Insira o valor (ex: 5.50)
- Escolha uma categoria
- Clique em "+ Adicionar"

### 3. Visualizar Despesas
- A lista mostra todas as suas despesas
- O gráfico pizza mostra a distribuição por categoria
- O dashboard mostra o resumo

### 4. Filtrar Despesas
- Use o filtro de categoria para ver gastos específicos
- Use o filtro de período para ver apenas o mês atual

### 5. Deletar Despesa
- Clique no ícone de lixeira 🗑️ na despesa desejada

## 📁 Estrutura do Projeto

```
controle-despesas/
├── public/
│   └── index.html          # HTML raiz
├── src/
│   ├── DespesasApp.jsx    # Componente principal
│   ├── App.js             # Wrapper do app
│   ├── App.css            # Estilos globais
│   ├── index.js           # Renderização React
│   └── index.css          # Estilos base
├── package.json           # Dependências
└── .gitignore            # Arquivos a ignorar
```

## 🔧 Configuração Firebase

As credenciais do Firebase já estão configuradas no arquivo `DespesasApp.jsx`:

```javascript
const firebaseConfig = {
  apiKey: "...",
  authDomain: "...",
  databaseURL: "...",
  projectId: "...",
  storageBucket: "...",
  messagingSenderId: "...",
  appId: "..."
};
```

Os dados são sincronizados automaticamente em tempo real.

## 🎨 Customização

### Alterar Cores
Procure por `background: 'linear-gradient...'` em `DespesasApp.jsx` e altere os códigos hexadecimais.

### Adicionar Categorias
Localize os `<option>` no formulário e adicione novas categorias.

### Modificar Layout
Os estilos estão em inline no objeto `styles` ao final do arquivo.

## 📱 Deploy

### Deploy com Firebase Hosting
```bash
npm install -g firebase-tools
npm run build
firebase login
firebase deploy
```

### Deploy com Vercel
```bash
npm install -g vercel
vercel
```

### Deploy com Netlify
```bash
npm run build
# Arraste a pasta 'build' para https://app.netlify.com
```

## 📱 Versão Mobile (React Native)

Para criar uma versão mobile, use React Native com a mesma lógica Firebase:
- React Native + Firebase
- Expo (mais simples para começar)
- Flutter + Firebase (alternativa)

## 🐛 Troubleshooting

**"Cannot find module 'firebase'"**
```bash
npm install firebase
```

**"Port 3000 already in use"**
```bash
npm start -- --port 3001
```

**Dados não salvam no Firebase**
- Verifique a conexão com internet
- Confirme que o Firebase está ativo
- Verifique as regras de segurança no Firebase Console

## 📊 Recursos Principais

### Autenticação
- Email/Senha com Firebase Auth
- Persistência automática de sessão

### Banco de Dados
- Realtime Database do Firebase
- Estrutura: `users/{uid}/despesas/{id}`
- Sincronização em tempo real

### Segurança
- Regras de segurança Firebase (apenas usuário autentico vê seus dados)
- Senhas criptografadas

## 🎓 Apresentação em Sala

**Dicas para sua apresentação:**
1. Mostre o login funcionando
2. Adicione algumas despesas
3. Mostre o gráfico em tempo real
4. Explique como os dados são salvos no Firebase
5. (Bonus) Mostre a versão mobile se tiver feito

## 📝 Notas

- Este é um projeto educacional
- Ideal para aprender React + Firebase
- Código totalmente customizável
- Use como base para seus projetos

## 📄 Licença

Livre para uso educacional.

---

**Desenvolvido com ❤️ para seu projeto acadêmico**
