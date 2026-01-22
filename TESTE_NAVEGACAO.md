# 🧪 Teste de Navegação - NEXUS

## Como Testar

1. **Abra o navegador:** http://localhost:8080
2. **Faça login**
3. **Abra o DevTools:** Pressione F12
4. **Vá na aba Console**
5. **Teste cada página** clicando no menu:

### ✅ Checklist de Navegação

- [ ] Dashboard (/)
- [ ] Novo Cadastro (/cadastro)
- [ ] Atendimentos (/atendimentos)
- [ ] Importação (/importacao)
- [ ] Relatórios (/relatorios)

### 📋 Para Cada Página, Anote:

1. **Carrega corretamente?** Sim / Não
2. **Fica tela preta?** Sim / Não
3. **Mostra "Carregando..."?** Sim / Não
4. **Tempo para carregar:** X segundos
5. **Erros no Console:** Copiar e colar aqui

---

## 🔍 Possíveis Problemas e Soluções

### Problema 1: Tela Completamente Preta
**Causa:** Erro de CSS ou JavaScript travando
**Solução:** Verificar erros no Console (F12)

### Problema 2: Fica "Carregando..." Infinito
**Causa:** Problema na autenticação ou query do banco
**Solução:** Verificar se está logado e se o Supabase está configurado

### Problema 3: Menu Aparece mas Conteúdo Fica Preto
**Causa:** Erro no componente da página específica
**Solução:** Verificar qual página está com problema

---

## 🐛 Como Reportar o Erro

Se encontrar tela preta, me envie:

1. **Qual página** (Dashboard, Importação, etc)
2. **O que aparece na tela** (completamente preta, loading, menu só, etc)
3. **Print do Console** (erros em vermelho)
4. **Print da tela**

---

## 🔧 Comando Rápido para Limpar Cache

Se a tela ficar preta, tente:

1. **Ctrl + Shift + R** (recarregar sem cache)
2. **Ctrl + Shift + Delete** (limpar cache do navegador)
3. Recarregar a página

---

## 📞 Precisa de Ajuda?

Me mande screenshot do Console com os erros!
