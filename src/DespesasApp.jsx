import React, { useState, useEffect } from 'react';
import { initializeApp } from 'firebase/app';
import { getAuth, createUserWithEmailAndPassword, signInWithEmailAndPassword, signOut, onAuthStateChanged } from 'firebase/auth';
import { getDatabase, ref, push, set, onValue, remove, update } from 'firebase/database';
import { BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, LineChart, Line } from 'recharts';
import { Trash2, LogOut, Plus, TrendingDown } from 'lucide-react';

// ⚙️ CONFIGURAÇÃO DO FIREBASE - COLE SUAS CREDENCIAIS AQUI
const firebaseConfig = {
  apiKey: "AIzaSyAP1hQyBquiP-OTJMAZeAimPhq4dhvtXhw",
  authDomain: "bancodedadosnuvem-408d7.firebaseapp.com",
  databaseURL: "https://bancodedadosnuvem-408d7-default-rtdb.firebaseio.com",
  projectId: "bancodedadosnuvem-408d7",
  storageBucket: "bancodedadosnuvem-408d7.firebasestorage.app",
  messagingSenderId: "821075693046",
  appId: "1:821075693046:web:e96f720a934037a7e08bd7",
  measurementId: "G-11KXQJZGTD"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const database = getDatabase(app);

export default function DespesasApp() {
  const [user, setUser] = useState(null);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [despesas, setDespesas] = useState([]);
  const [isRegistering, setIsRegistering] = useState(false);
  const [loading, setLoading] = useState(false);
  const [novaDescricao, setNovaDescricao] = useState('');
  const [novoValor, setNovoValor] = useState('');
  const [novaCategoria, setNovaCategoria] = useState('Alimentação');
  const [filtroCategoria, setFiltroCategoria] = useState('Todas');
  const [filtroMes, setFiltroMes] = useState('Todos');

  // 🔐 Verificar se usuário está autenticado
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      if (currentUser) {
        carregarDespesas(currentUser.uid);
      }
    });
    return unsubscribe;
  }, []);

  // 📥 Carregar despesas do Firebase
  const carregarDespesas = (uid) => {
    const despesasRef = ref(database, `users/${uid}/despesas`);
    onValue(despesasRef, (snapshot) => {
      const dados = snapshot.val();
      if (dados) {
        const lista = Object.keys(dados).map(key => ({
          id: key,
          ...dados[key]
        }));
        setDespesas(lista.sort((a, b) => new Date(b.data) - new Date(a.data)));
      } else {
        setDespesas([]);
      }
    });
  };

  // 📝 Registrar novo usuário
  const handleRegistro = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await createUserWithEmailAndPassword(auth, email, password);
      setEmail('');
      setPassword('');
      setIsRegistering(false);
    } catch (error) {
      alert('Erro: ' + error.message);
    }
    setLoading(false);
  };

  // 🔑 Login
  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await signInWithEmailAndPassword(auth, email, password);
      setEmail('');
      setPassword('');
    } catch (error) {
      alert('Erro: ' + error.message);
    }
    setLoading(false);
  };

  // 🚪 Logout
  const handleLogout = async () => {
    await signOut(auth);
    setDespesas([]);
  };

  // ➕ Adicionar despesa
  const adicionarDespesa = async (e) => {
    e.preventDefault();
    if (!novaDescricao || !novoValor) {
      alert('Preencha todos os campos!');
      return;
    }

    const data = new Date().toISOString().split('T')[0];
    const novaDespesa = {
      descricao: novaDescricao,
      valor: parseFloat(novoValor),
      categoria: novaCategoria,
      data: data,
      timestamp: Date.now()
    };

    try {
      const despesasRef = ref(database, `users/${user.uid}/despesas`);
      await push(despesasRef, novaDespesa);
      setNovaDescricao('');
      setNovoValor('');
      setNovaCategoria('Alimentação');
    } catch (error) {
      alert('Erro ao salvar: ' + error.message);
    }
  };

  // 🗑️ Deletar despesa
  const deletarDespesa = async (id) => {
    try {
      const despesaRef = ref(database, `users/${user.uid}/despesas/${id}`);
      await remove(despesaRef);
    } catch (error) {
      alert('Erro ao deletar: ' + error.message);
    }
  };

  // 📊 Calcular totais
  const filtrarDespesas = () => {
    return despesas.filter(d => {
      const passaCategoria = filtroCategoria === 'Todas' || d.categoria === filtroCategoria;
      const mesD = d.data.substring(0, 7);
      const mesAtual = new Date().toISOString().substring(0, 7);
      const passaMes = filtroMes === 'Todos' || mesD === mesAtual;
      return passaCategoria && passaMes;
    });
  };

  const despesasFiltradas = filtrarDespesas();
  const totalDespesas = despesasFiltradas.reduce((acc, d) => acc + d.valor, 0);

  // 📈 Dados para gráficos
  const dadosPorCategoria = Object.entries(
    despesasFiltradas.reduce((acc, d) => {
      acc[d.categoria] = (acc[d.categoria] || 0) + d.valor;
      return acc;
    }, {})
  ).map(([nome, valor]) => ({ name: nome, value: valor }));

  const cores = ['#FF6B6B', '#4ECDC4', '#45B7D1', '#FFA07A', '#98D8C8', '#F7DC6F'];

  // ❌ Tela de Login/Registro
  if (!user) {
    return (
      <div style={styles.container}>
        <div style={styles.loginBox}>
          <div style={styles.loginHeader}>
            <TrendingDown size={40} style={{ color: '#FF6B6B' }} />
            <h1 style={styles.titulo}>Controle de Despesas</h1>
            <p style={styles.subtitulo}>Gerencie suas finanças com facilidade</p>
          </div>

          <form onSubmit={isRegistering ? handleRegistro : handleLogin} style={styles.form}>
            <div style={styles.inputGroup}>
              <label style={styles.label}>Email</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                style={styles.input}
                placeholder="seu@email.com"
                required
              />
            </div>

            <div style={styles.inputGroup}>
              <label style={styles.label}>Senha</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                style={styles.input}
                placeholder="••••••••"
                required
              />
            </div>

            <button type="submit" style={styles.botaoPrincipal} disabled={loading}>
              {loading ? 'Aguarde...' : (isRegistering ? 'Criar Conta' : 'Entrar')}
            </button>
          </form>

          <div style={styles.divider}>ou</div>

          <button
            onClick={() => setIsRegistering(!isRegistering)}
            style={styles.botaoSecundario}
          >
            {isRegistering ? 'Já tenho conta' : 'Criar nova conta'}
          </button>
        </div>
      </div>
    );
  }

  // ✅ Tela Principal (Dashboard)
  return (
    <div style={styles.appContainer}>
      {/* Header */}
      <div style={styles.header}>
        <div style={styles.headerContent}>
          <h1 style={styles.appTitulo}>💰 Despesas</h1>
          <p style={styles.userInfo}>{user.email}</p>
        </div>
        <button onClick={handleLogout} style={styles.logoutBtn}>
          <LogOut size={20} /> Sair
        </button>
      </div>

      <div style={styles.content}>
        {/* Lado esquerdo - Formulário e Lista */}
        <div style={styles.mainSection}>
          {/* Formulário */}
          <div style={styles.card}>
            <h2 style={styles.cardTitulo}>➕ Nova Despesa</h2>
            <form onSubmit={adicionarDespesa} style={styles.formDespesa}>
              <div style={styles.formRow}>
                <input
                  type="text"
                  placeholder="Descrição"
                  value={novaDescricao}
                  onChange={(e) => setNovaDescricao(e.target.value)}
                  style={styles.inputDespesa}
                />
                <input
                  type="number"
                  step="0.01"
                  placeholder="Valor"
                  value={novoValor}
                  onChange={(e) => setNovoValor(e.target.value)}
                  style={styles.inputDespesa}
                />
              </div>
              <div style={styles.formRow}>
                <select
                  value={novaCategoria}
                  onChange={(e) => setNovaCategoria(e.target.value)}
                  style={styles.inputDespesa}
                >
                  <option>Alimentação</option>
                  <option>Transporte</option>
                  <option>Saúde</option>
                  <option>Lazer</option>
                  <option>Educação</option>
                  <option>Outros</option>
                </select>
                <button type="submit" style={styles.botaoAdicionar}>
                  <Plus size={20} /> Adicionar
                </button>
              </div>
            </form>
          </div>

          {/* Filtros */}
          <div style={styles.card}>
            <h3 style={styles.cardTitulo}>🔍 Filtros</h3>
            <div style={styles.filtrosContainer}>
              <div>
                <label style={styles.filterLabel}>Categoria:</label>
                <select
                  value={filtroCategoria}
                  onChange={(e) => setFiltroCategoria(e.target.value)}
                  style={styles.selectFiltro}
                >
                  <option>Todas</option>
                  <option>Alimentação</option>
                  <option>Transporte</option>
                  <option>Saúde</option>
                  <option>Lazer</option>
                  <option>Educação</option>
                  <option>Outros</option>
                </select>
              </div>
              <div>
                <label style={styles.filterLabel}>Período:</label>
                <select
                  value={filtroMes}
                  onChange={(e) => setFiltroMes(e.target.value)}
                  style={styles.selectFiltro}
                >
                  <option>Todos</option>
                  <option>Este mês</option>
                </select>
              </div>
            </div>
          </div>

          {/* Lista de Despesas */}
          <div style={styles.card}>
            <h2 style={styles.cardTitulo}>📋 Despesas</h2>
            {despesasFiltradas.length === 0 ? (
              <p style={styles.emptyState}>Nenhuma despesa registrada</p>
            ) : (
              <div style={styles.despesasList}>
                {despesasFiltradas.map(d => (
                  <div key={d.id} style={styles.despesaItem}>
                    <div style={styles.despesaInfo}>
                      <div style={styles.despesaTexto}>
                        <strong style={styles.descricao}>{d.descricao}</strong>
                        <span style={styles.categoria}>{d.categoria}</span>
                        <span style={styles.data}>{new Date(d.data).toLocaleDateString('pt-BR')}</span>
                      </div>
                    </div>
                    <div style={styles.despesaValor}>
                      <strong style={{ color: '#FF6B6B', fontSize: '18px' }}>
                        R$ {d.valor.toFixed(2)}
                      </strong>
                      <button
                        onClick={() => deletarDespesa(d.id)}
                        style={styles.btnDelete}
                        title="Deletar"
                      >
                        <Trash2 size={18} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Lado direito - Dashboard */}
        <div style={styles.sidebarSection}>
          {/* Card de Total */}
          <div style={styles.totalCard}>
            <h3 style={styles.totalLabel}>Total de Despesas</h3>
            <p style={styles.totalValor}>R$ {totalDespesas.toFixed(2)}</p>
            <p style={styles.totalPeriodo}>
              {filtroMes === 'Todos' ? 'Todas' : 'Este mês'}
            </p>
          </div>

          {/* Gráfico Pizza */}
          {dadosPorCategoria.length > 0 && (
            <div style={styles.graficoCard}>
              <h3 style={styles.cardTitulo}>Por Categoria</h3>
              <ResponsiveContainer width="100%" height={250}>
                <PieChart>
                  <Pie
                    data={dadosPorCategoria}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, value }) => `${name}: R$ ${value.toFixed(2)}`}
                    outerRadius={70}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {dadosPorCategoria.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={cores[index % cores.length]} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value) => `R$ ${value.toFixed(2)}`} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          )}

          {/* Estatísticas */}
          <div style={styles.estadisticas}>
            <h3 style={styles.cardTitulo}>📊 Resumo</h3>
            <div style={styles.stats}>
              <div style={styles.statItem}>
                <span style={styles.statLabel}>Total de Despesas</span>
                <span style={styles.statValue}>{despesasFiltradas.length}</span>
              </div>
              <div style={styles.statItem}>
                <span style={styles.statLabel}>Categoria Maior</span>
                <span style={styles.statValue}>
                  {dadosPorCategoria.length > 0 
                    ? dadosPorCategoria.reduce((a, b) => a.value > b.value ? a : b).name
                    : '—'}
                </span>
              </div>
              <div style={styles.statItem}>
                <span style={styles.statLabel}>Ticket Médio</span>
                <span style={styles.statValue}>
                  R$ {despesasFiltradas.length > 0 
                    ? (totalDespesas / despesasFiltradas.length).toFixed(2)
                    : '0.00'}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// 🎨 Estilos
const styles = {
  container: {
    minHeight: '100vh',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
    fontFamily: "'Segoe UI', Tahoma, Geneva, Verdana, sans-serif",
    padding: '20px'
  },
  loginBox: {
    background: 'white',
    borderRadius: '20px',
    padding: '40px',
    width: '100%',
    maxWidth: '400px',
    boxShadow: '0 20px 60px rgba(0,0,0,0.3)'
  },
  loginHeader: {
    textAlign: 'center',
    marginBottom: '30px'
  },
  titulo: {
    fontSize: '28px',
    color: '#333',
    margin: '15px 0 5px 0',
    fontWeight: 'bold'
  },
  subtitulo: {
    color: '#666',
    fontSize: '14px',
    margin: 0
  },
  form: {
    display: 'flex',
    flexDirection: 'column',
    gap: '15px'
  },
  inputGroup: {
    display: 'flex',
    flexDirection: 'column'
  },
  label: {
    fontSize: '13px',
    fontWeight: '600',
    color: '#333',
    marginBottom: '5px'
  },
  input: {
    padding: '10px 15px',
    border: '2px solid #e0e0e0',
    borderRadius: '8px',
    fontSize: '14px',
    transition: 'border-color 0.3s',
    fontFamily: 'inherit'
  },
  botaoPrincipal: {
    padding: '12px',
    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
    color: 'white',
    border: 'none',
    borderRadius: '8px',
    fontWeight: 'bold',
    cursor: 'pointer',
    fontSize: '15px',
    transition: 'transform 0.2s',
    marginTop: '10px'
  },
  divider: {
    textAlign: 'center',
    color: '#999',
    margin: '20px 0',
    fontSize: '13px'
  },
  botaoSecundario: {
    padding: '10px',
    background: '#f5f5f5',
    color: '#667eea',
    border: '2px solid #e0e0e0',
    borderRadius: '8px',
    cursor: 'pointer',
    fontWeight: '600',
    fontSize: '14px',
    transition: 'all 0.2s'
  },

  // App Styles
  appContainer: {
    minHeight: '100vh',
    background: '#f5f7fa',
    fontFamily: "'Segoe UI', Tahoma, Geneva, Verdana, sans-serif"
  },
  header: {
    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
    color: 'white',
    padding: '25px 30px',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    boxShadow: '0 4px 15px rgba(0,0,0,0.1)'
  },
  headerContent: {
    flex: 1
  },
  appTitulo: {
    margin: 0,
    fontSize: '28px',
    fontWeight: 'bold'
  },
  userInfo: {
    margin: '5px 0 0 0',
    fontSize: '14px',
    opacity: 0.9
  },
  logoutBtn: {
    background: 'rgba(255,255,255,0.2)',
    color: 'white',
    border: 'none',
    padding: '10px 15px',
    borderRadius: '8px',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    fontWeight: '600',
    transition: 'background 0.2s'
  },
  content: {
    display: 'grid',
    gridTemplateColumns: '1fr 350px',
    gap: '25px',
    padding: '30px',
    maxWidth: '1400px',
    margin: '0 auto'
  },
  mainSection: {
    display: 'flex',
    flexDirection: 'column',
    gap: '25px'
  },
  sidebarSection: {
    display: 'flex',
    flexDirection: 'column',
    gap: '25px'
  },
  card: {
    background: 'white',
    borderRadius: '12px',
    padding: '25px',
    boxShadow: '0 2px 8px rgba(0,0,0,0.08)'
  },
  cardTitulo: {
    margin: '0 0 20px 0',
    fontSize: '16px',
    fontWeight: 'bold',
    color: '#333'
  },
  formDespesa: {
    display: 'flex',
    flexDirection: 'column',
    gap: '15px'
  },
  formRow: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
    gap: '10px'
  },
  inputDespesa: {
    padding: '10px 12px',
    border: '2px solid #e0e0e0',
    borderRadius: '8px',
    fontSize: '14px',
    fontFamily: 'inherit'
  },
  botaoAdicionar: {
    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
    color: 'white',
    border: 'none',
    padding: '10px 15px',
    borderRadius: '8px',
    fontWeight: '600',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '8px',
    fontSize: '14px'
  },
  filtrosContainer: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: '15px'
  },
  filterLabel: {
    display: 'block',
    fontSize: '13px',
    fontWeight: '600',
    marginBottom: '5px',
    color: '#333'
  },
  selectFiltro: {
    width: '100%',
    padding: '8px',
    border: '2px solid #e0e0e0',
    borderRadius: '8px',
    fontSize: '13px',
    fontFamily: 'inherit'
  },
  despesasList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '10px',
    maxHeight: '500px',
    overflowY: 'auto'
  },
  despesaItem: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '15px',
    background: '#f9f9f9',
    borderRadius: '8px',
    borderLeft: '4px solid #667eea'
  },
  despesaInfo: {
    flex: 1
  },
  despesaTexto: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px'
  },
  descricao: {
    color: '#333',
    fontSize: '15px'
  },
  categoria: {
    background: '#e3e3ff',
    color: '#667eea',
    padding: '3px 8px',
    borderRadius: '12px',
    fontSize: '12px',
    fontWeight: '600'
  },
  data: {
    color: '#999',
    fontSize: '12px'
  },
  despesaValor: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px'
  },
  btnDelete: {
    background: '#ff6b6b',
    color: 'white',
    border: 'none',
    padding: '6px 10px',
    borderRadius: '6px',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    transition: 'opacity 0.2s'
  },
  emptyState: {
    textAlign: 'center',
    color: '#999',
    padding: '30px',
    fontSize: '14px'
  },
  totalCard: {
    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
    color: 'white',
    borderRadius: '12px',
    padding: '25px',
    boxShadow: '0 2px 8px rgba(0,0,0,0.08)'
  },
  totalLabel: {
    margin: 0,
    fontSize: '14px',
    opacity: 0.9,
    marginBottom: '10px'
  },
  totalValor: {
    margin: 0,
    fontSize: '32px',
    fontWeight: 'bold',
    marginBottom: '5px'
  },
  totalPeriodo: {
    margin: 0,
    fontSize: '13px',
    opacity: 0.8
  },
  graficoCard: {
    background: 'white',
    borderRadius: '12px',
    padding: '25px',
    boxShadow: '0 2px 8px rgba(0,0,0,0.08)'
  },
  estadisticas: {
    background: 'white',
    borderRadius: '12px',
    padding: '25px',
    boxShadow: '0 2px 8px rgba(0,0,0,0.08)'
  },
  stats: {
    display: 'flex',
    flexDirection: 'column',
    gap: '15px'
  },
  statItem: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '12px',
    background: '#f9f9f9',
    borderRadius: '8px'
  },
  statLabel: {
    color: '#666',
    fontSize: '13px'
  },
  statValue: {
    color: '#667eea',
    fontWeight: 'bold',
    fontSize: '16px'
  }
};
