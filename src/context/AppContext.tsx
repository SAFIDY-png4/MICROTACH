import React, { createContext, useContext, useState, ReactNode } from 'react';
import { User, Task, TaskSubmission, Transaction, Notification, AuthState, SiteSettings, Affiliation } from '../types';
import { mockUsers, mockTasks, mockSubmissions, mockTransactions, mockNotifications, mockSettings, mockAffiliations } from '../data/mockData';

interface AppContextType {
  // Auth
  auth: AuthState;
  login: (email: string, password: string) => Promise<boolean>;
  register: (userData: Partial<User>, password: string) => Promise<boolean>;
  logout: () => void;

  // Users
  users: User[];
  updateUser: (user: User) => void;
  getUserById: (id: string) => User | undefined;

  // Tasks
  tasks: Task[];
  addTask: (task: Omit<Task, 'id' | 'dateCreation'>) => void;
  updateTask: (task: Task) => void;
  getTaskById: (id: string) => Task | undefined;

  // Submissions
  submissions: TaskSubmission[];
  addSubmission: (submission: Omit<TaskSubmission, 'id' | 'dateSoumission'>) => void;
  updateSubmission: (submission: TaskSubmission) => void;
  getSubmissionsByUser: (userId: string) => TaskSubmission[];
  getSubmissionsByTask: (taskId: string) => TaskSubmission[];

  // Transactions
  transactions: Transaction[];
  addTransaction: (transaction: Omit<Transaction, 'id' | 'dateDemande' | 'reference'>) => void;
  updateTransaction: (transaction: Transaction) => void;
  getTransactionsByUser: (userId: string) => Transaction[];

  // Notifications
  notifications: Notification[];
  addNotification: (notification: Omit<Notification, 'id' | 'dateCreation'>) => void;
  markNotificationAsRead: (id: string) => void;
  getNotificationsByUser: (userId: string) => Notification[];
  getUnreadCount: (userId: string) => number;

  // Settings
  settings: SiteSettings;

  // Affiliation
  affiliations: Affiliation[];
  addAffiliation: (userId: string, parentId: string) => void;
  getUserAffiliation: (userId: string) => Affiliation | undefined;
  getUserReferrals: (userId: string) => Affiliation[];

  // Helpers
  formatCurrency: (amount: number) => string;
  generateReference: () => string;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [auth, setAuth] = useState<AuthState>({ isAuthenticated: false, user: null });
  const [users, setUsers] = useState<User[]>(mockUsers);
  const [tasks, setTasks] = useState<Task[]>(mockTasks);
  const [submissions, setSubmissions] = useState<TaskSubmission[]>(mockSubmissions);
  const [transactions, setTransactions] = useState<Transaction[]>(mockTransactions);
  const [notifications, setNotifications] = useState<Notification[]>(mockNotifications);
  const [settings] = useState<SiteSettings>(mockSettings);
  const [affiliations, setAffiliations] = useState<Affiliation[]>(mockAffiliations);

  // Simulation du mot de passe (en production, ceci serait hashé)
  const passwords: Record<string, string> = {
    'safidybusness@gmail.com': '@Safidy15',
  };

  const login = async (email: string, password: string): Promise<boolean> => {
    // Simulation de délai réseau
    await new Promise(resolve => setTimeout(resolve, 500));

    const user = users.find(u => u.email === email);
    if (user && passwords[email] === password) {
      const updatedUser = { ...user, derniereConnexion: new Date() };
      setAuth({ isAuthenticated: true, user: updatedUser });
      setUsers(prev => prev.map(u => u.id === user.id ? updatedUser : u));
      return true;
    }
    return false;
  };

  const register = async (userData: Partial<User>, password: string): Promise<boolean> => {
    await new Promise(resolve => setTimeout(resolve, 500));

    if (users.some(u => u.email === userData.email)) {
      return false;
    }

    const newUser: User = {
      id: `user-${Date.now()}`,
      nom: userData.nom || '',
      prenom: userData.prenom || '',
      email: userData.email || '',
      telephone: userData.telephone || '',
      role: userData.role || 'utilisateur',
      solde: 0,
      soldeGele: 0,
      status: 'actif',
      dateInscription: new Date(),
      derniereConnexion: new Date(),
    };

    setUsers(prev => [...prev, newUser]);
    passwords[newUser.email] = password;
    setAuth({ isAuthenticated: true, user: newUser });
    return true;
  };

  const logout = () => {
    setAuth({ isAuthenticated: false, user: null });
  };

  const updateUser = (user: User) => {
    setUsers(prev => prev.map(u => u.id === user.id ? user : u));
    if (auth.user?.id === user.id) {
      setAuth({ isAuthenticated: true, user });
    }
  };

  const getUserById = (id: string) => users.find(u => u.id === id);

  const addTask = (taskData: Omit<Task, 'id' | 'dateCreation'>) => {
    const newTask: Task = {
      ...taskData,
      id: `task-${Date.now()}`,
      dateCreation: new Date(),
    };
    setTasks(prev => [newTask, ...prev]);
  };

  const updateTask = (task: Task) => {
    setTasks(prev => prev.map(t => t.id === task.id ? task : t));
  };

  const getTaskById = (id: string) => tasks.find(t => t.id === id);

  const addSubmission = (submissionData: Omit<TaskSubmission, 'id' | 'dateSoumission'>) => {
    const newSubmission: TaskSubmission = {
      ...submissionData,
      id: `sub-${Date.now()}`,
      dateSoumission: new Date(),
    };
    setSubmissions(prev => [newSubmission, ...prev]);
  };

  const updateSubmission = (submission: TaskSubmission) => {
    setSubmissions(prev => prev.map(s => s.id === submission.id ? submission : s));
  };

  const getSubmissionsByUser = (userId: string) => 
    submissions.filter(s => s.utilisateurId === userId);

  const getSubmissionsByTask = (taskId: string) => 
    submissions.filter(s => s.tacheId === taskId);

  const generateReference = () => {
    const date = new Date().toISOString().slice(0, 10).replace(/-/g, '');
    const random = Math.floor(Math.random() * 10000).toString().padStart(5, '0');
    return `REF-${date}-${random}`;
  };

  const addTransaction = (transactionData: Omit<Transaction, 'id' | 'dateDemande' | 'reference'>) => {
    const newTransaction: Transaction = {
      ...transactionData,
      id: `trans-${Date.now()}`,
      reference: generateReference(),
      dateDemande: new Date(),
    };
    setTransactions(prev => [newTransaction, ...prev]);
  };

  const updateTransaction = (transaction: Transaction) => {
    setTransactions(prev => prev.map(t => t.id === transaction.id ? transaction : t));
  };

  const getTransactionsByUser = (userId: string) => 
    transactions.filter(t => t.userId === userId);

  const addNotification = (notificationData: Omit<Notification, 'id' | 'dateCreation'>) => {
    const newNotification: Notification = {
      ...notificationData,
      id: `notif-${Date.now()}`,
      dateCreation: new Date(),
    };
    setNotifications(prev => [newNotification, ...prev]);
  };

  const markNotificationAsRead = (id: string) => {
    setNotifications(prev => prev.map(n => n.id === id ? { ...n, lue: true } : n));
  };

  const getNotificationsByUser = (userId: string) => 
    notifications.filter(n => n.destinataireId === userId)
      .sort((a, b) => new Date(b.dateCreation).getTime() - new Date(a.dateCreation).getTime());

  const getUnreadCount = (userId: string) => 
    notifications.filter(n => n.destinataireId === userId && !n.lue).length;

  const formatCurrency = (amount: number) => 
    new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: 2, maximumFractionDigits: 4 }).format(amount);

  const addAffiliation = (userId: string, parentId: string) => {
    const user = users.find(u => u.id === userId);
    const parent = users.find(u => u.id === parentId);
    if (user && parent) {
      const newAffiliation: Affiliation = {
        id: `aff-${Date.now()}`,
        userId: user.id,
        userName: `${user.prenom} ${user.nom}`,
        parentId: parent.id,
        parentName: `${parent.prenom} ${parent.nom}`,
        dateInscription: new Date(),
        totalGains: 0,
        commissionGained: 0,
      };
      setAffiliations(prev => [...prev, newAffiliation]);
    }
  };

  const getUserAffiliation = (userId: string) => 
    affiliations.find(a => a.userId === userId);

  const getUserReferrals = (userId: string) => 
    affiliations.filter(a => a.parentId === userId);

  return (
    <AppContext.Provider value={{
      auth,
      login,
      register,
      logout,
      users,
      updateUser,
      getUserById,
      tasks,
      addTask,
      updateTask,
      getTaskById,
      submissions,
      addSubmission,
      updateSubmission,
      getSubmissionsByUser,
      getSubmissionsByTask,
      transactions,
      addTransaction,
      updateTransaction,
      getTransactionsByUser,
      notifications,
      addNotification,
      markNotificationAsRead,
      getNotificationsByUser,
      getUnreadCount,
      settings,
      affiliations,
      addAffiliation,
      getUserAffiliation,
      getUserReferrals,
      formatCurrency,
      generateReference,
    }}>
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
