import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";

// IMPORTANDO SQLITE
import * as SQLite from "expo-sqlite";
import { SQLiteProvider } from "expo-sqlite";

// IMPORTANDO INICIALIZAÇÃO DO BANCO
import { initializeDatabase } from "./services/database";

// IMPORTANDO AS TELAS
import HomeScreen from "./screens/HomeScreen";
import ResumoScreen from "./screens/ResumoScreen";
import HistoricoScreen from "./screens/HistoricoScreen";
import EditarRegistroScreen from "./screens/EditarRegistroScreen";
import { AppProvider, useAppContext } from "./contexts/AppContext";
import ApiScreen from "./screens/ApiScreen";
import TarefasScreen from "./screens/TarefaScreen";
// CONFIGURAÇÃO DO SQLITE PARA WEB
// Executa antes de abrir o banco no navegador.
if (process.env.EXPO_OS === "web") {
  SQLite.configureWeb({});
}

// CRIANDO O NAVEGADOR
const Stack = createNativeStackNavigator();

function AppNavigator() {
  const { temaAtual } = useAppContext();

  const headerTema = {
    light: {
      backgroundColor: "#2563EB",
      titleColor: "#FFFFFF",
    },
    dark: {
      backgroundColor: "#1E293B",
      titleColor: "#F8FAFC",
    },
    purpleTheme: {
      backgroundColor: "#5B21B6",
      titleColor: "#F5F3FF",
    },
  };

  const headerAtual = headerTema[temaAtual] || headerTema.light;

  return (
    <NavigationContainer>
      <Stack.Navigator
        initialRouteName="Inicio"
        screenOptions={{
          headerStyle: {
            backgroundColor: headerAtual.backgroundColor,
          },

          headerTintColor: headerAtual.titleColor,

          headerTitleStyle: {
            fontWeight: "bold",
          },

          headerTitleAlign: "left",
        }}
      >
        {/* TELA INICIAL */}

        <Stack.Screen
          name="Inicio"
          component={HomeScreen}
          options={{
            title: "Meu Contador de Metas",
          }}
        />

        {/* TELA DE CONSULTA API */}

        <Stack.Screen
          name="API"
          component={ApiScreen}
          options={{
            title: "Consulta API",
          }}
        />

        {/* TELA DE RESUMO */}

        <Stack.Screen
          name="Resumo"
          component={ResumoScreen}
          options={{
            title: "Resumo da Meta",
          }}
        />

        {/* TELA DE HISTÓRICO */}

        <Stack.Screen
          name="Historico"
          component={HistoricoScreen}
          options={{
            title: "Histórico de Metas",
          }}
        />

        {/* TELA DE EDITAR */}

        <Stack.Screen
          name="EditarRegistro"
          component={EditarRegistroScreen}
          options={{
            title: "Editar Registro",
          }}
        />

        {/* TELA DE TAREFAS */}

        <Stack.Screen
          name="Tarefas"
          component={TarefasScreen}
          options={{
            title: "Gerenciador de Tarefas",
          }}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
}

export default function App() {
  return (
    <SQLiteProvider
      databaseName="metas.db"
      onInit={initializeDatabase}
      onError={(erro) => {
        console.error("ERRO AO INICIALIZAR SQLITE:", erro);
      }}
    >
      <AppProvider>
        <AppNavigator />
      </AppProvider>
    </SQLiteProvider>
  );
}
