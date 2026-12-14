import { useState } from "react";
import { StatusBar } from "expo-status-bar";

import {
  Text,
  View,
  Pressable,
  ScrollView,
  useWindowDimensions,
  StyleSheet,
  Alert,
  TextInput,
} from "react-native";

import { useSQLiteContext } from "expo-sqlite";
import { salvarRegistro } from "../services/database";
import { useAppContext } from "../contexts/AppContext";
import { colors } from "../colors";

export default function HomeScreen({ navigation }) {
  const db = useSQLiteContext();
  const { temaAtual, tema, trocarTema, nomeUsuario, setNomeUsuario } =
    useAppContext();

  // ESTADOS
  const [contador, setContador] = useState(0);
  const [mensagemSalvamento, setMensagemSalvamento] = useState("");
  const [salvando, setSalvando] = useState(false);

  // RESPONSIVIDADE
  const { width } = useWindowDimensions();
  const telaCompacta = width < 380;
  const isDark = temaAtual !== "light";

  // META E PROGRESSO
  const meta = 10;
  const progresso = Math.min((contador / meta) * 100, 100);
  const progressoArredondado = Math.round(progresso);

  const nomeExibicao = nomeUsuario.trim() || "Estudante";

  const temaRoxo = temaAtual === "purpleTheme";

  const paleta = {
    fundo: tema.background,
    superficie: tema.surface,
    superficieAlt: isDark ? tema.visor : "#F8FAFC",
    texto: tema.text,
    textoSuave: tema.subtitle,
    borda: tema.border,
    primaria: temaRoxo ? colors.purple : "#2563EB",
    primariaSuave: temaRoxo
      ? "rgba(124, 58, 237, 0.2)"
      : isDark
        ? "rgba(37, 99, 235, 0.18)"
        : "#EFF6FF",
    sucesso: colors.success,
    sucessoSuave: isDark ? "rgba(34, 164, 71, 0.16)" : "#ECFDF3",
    avisoSuave: isDark ? "rgba(245, 158, 11, 0.16)" : "#FFFBEB",
    trilha: tema.progressTrack,
    sombra: isDark ? "#000000" : "#0F172A",
  };

  function obterMensagemProgresso() {
    if (contador >= meta) {
      return "Meta concluída! Você fez um ótimo trabalho hoje.";
    }
    if (progresso >= 70) {
      return `Você já completou ${progressoArredondado}% da sua meta! Falta pouco.`;
    }
    if (progresso >= 40) {
      return `Bom ritmo! Você já alcançou ${progressoArredondado}% da sua meta.`;
    }
    if (progresso > 0) {
      return `Você começou bem. Já completou ${progressoArredondado}% da sua meta.`;
    }
    return "Comece agora e dê o primeiro passo rumo à sua meta.";
  }

  function obterRotuloTema() {
    if (temaAtual === "light") return "Modo escuro";
    if (temaAtual === "dark") return "Modo roxo";
    return "Modo claro";
  }

  function obterIconeTema() {
    if (temaAtual === "light") return "";
    if (temaAtual === "dark") return "";
    return "";
  }

  // ABRIR TELA DE RESUMO
  const abrirResumo = () => {
    navigation.navigate("Resumo", {
      nome: nomeExibicao,
      contador,
      meta,
      temaAtual,
    });
  };

  // =======================================
  // SALVAR RESULTADO NO HISTÓRICO
  // =======================================
  const salvarNoHistorico = async () => {
    setSalvando(true);
    setMensagemSalvamento("");

    try {
      const registro = {
        nome: nomeExibicao,
        contador: contador,
        meta: meta,
        progresso: Math.round(progresso),
        data: new Date().toISOString(),
      };

      const id = await salvarRegistro(db, registro);
      console.log("Registro salvo. ID:", id);

      setMensagemSalvamento("Resultado salvo no histórico com sucesso.");
    } catch (erro) {
      console.error("Erro ao salvar no SQLite:", erro);
      setMensagemSalvamento("Não foi possível salvar o resultado.");
    } finally {
      setSalvando(false);
    }
  };

  const confirmarZerar = () => {
    if (contador === 0) return;

    Alert.alert(
      "Zerar contador",
      "Deseja realmente zerar o progresso atual?",
      [
        { text: "Cancelar", style: "cancel" },
        {
          text: "Zerar",
          style: "destructive",
          onPress: () => {
            setContador(0);
            setMensagemSalvamento("");
          },
        },
      ],
    );
  };

  const diminuir = () => setContador((valor) => Math.max(0, valor - 1));
  const aumentar = () => setContador((valor) => valor + 1);

  return (
    <View style={[localStyles.screen, { backgroundColor: paleta.fundo }]}>
      <StatusBar style={isDark ? "light" : "dark"} />

      <ScrollView
        contentContainerStyle={localStyles.scrollContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <View style={localStyles.contentWrap}>
          {/* CABEÇALHO */}
          <View style={localStyles.header}>
            <View style={localStyles.headerTopRow}>
              <View style={localStyles.brandBlock}>
                <Text style={[localStyles.eyebrow, { color: paleta.primaria }]}>
                  PRODUTIVIDADE DIÁRIA
                </Text>
                <Text
                  style={[
                    localStyles.appName,
                    { color: paleta.texto, fontSize: telaCompacta ? 26 : 30 },
                  ]}
                >
                  Meu Contador de Metas
                </Text>
              </View>

              <View
                style={[
                  localStyles.headerBadge,
                  {
                    backgroundColor: paleta.superficie,
                    borderColor: paleta.borda,
                  },
                ]}
              >
                <Text style={[localStyles.headerBadgeText, { color: paleta.primaria }]}>
                  {progressoArredondado}%
                </Text>
              </View>
            </View>

            <Text style={[localStyles.greeting, { color: paleta.texto }]}>
              Olá, {nomeExibicao}!
            </Text>
            <Text style={[localStyles.headerSubtitle, { color: paleta.textoSuave }]}>
              Organize seu dia, acompanhe seu progresso e avance nas suas metas.
            </Text>

            <View
              style={[
                localStyles.nameFieldWrap,
                {
                  backgroundColor: paleta.superficie,
                  borderColor: paleta.borda,
                },
              ]}
            >
              <Text style={[localStyles.nameFieldLabel, { color: paleta.textoSuave }]}>
                Seu nome
              </Text>
              <TextInput
                value={nomeUsuario}
                onChangeText={setNomeUsuario}
                placeholder="Digite seu nome"
                placeholderTextColor={isDark ? "#94A3B8" : "#94A3B8"}
                style={[localStyles.nameInput, { color: paleta.texto }]}
              />
            </View>
          </View>

          {/* CARTÃO PRINCIPAL DE PROGRESSO */}
          <View
            style={[
              localStyles.heroCard,
              {
                backgroundColor: paleta.superficie,
                borderColor: paleta.borda,
                shadowColor: paleta.sombra,
              },
            ]}
          >
            <View style={localStyles.heroTopRow}>
              <View style={{ flex: 1 }}>
                <Text style={[localStyles.sectionLabel, { color: paleta.textoSuave }]}>
                  Progresso da sua meta
                </Text>
                <Text style={[localStyles.heroTitle, { color: paleta.texto }]}>
                  Continue avançando
                </Text>
              </View>

              <View
                style={[
                  localStyles.statusPill,
                  {
                    backgroundColor:
                      contador >= meta ? paleta.sucessoSuave : paleta.primariaSuave,
                    borderColor:
                      contador >= meta
                        ? isDark
                          ? "rgba(34,164,71,0.35)"
                          : "#BBF7D0"
                        : isDark
                          ? "rgba(37,99,235,0.35)"
                          : "#BFDBFE",
                  },
                ]}
              >
                <Text
                  style={[
                    localStyles.statusPillText,
                    { color: contador >= meta ? paleta.sucesso : paleta.primaria },
                  ]}
                >
                  {contador >= meta ? "Concluída" : "Em andamento"}
                </Text>
              </View>
            </View>

            <View style={localStyles.progressNumbersRow}>
              <View>
                <Text style={[localStyles.counterValue, { color: paleta.texto }]}>
                  {contador}
                </Text>
                <Text style={[localStyles.counterLabel, { color: paleta.textoSuave }]}>
                  concluído(s)
                </Text>
              </View>

              <View style={localStyles.metaBox}>
                <Text style={[localStyles.metaLabel, { color: paleta.textoSuave }]}>
                  Meta
                </Text>
                <Text style={[localStyles.metaValue, { color: paleta.texto }]}>
                  {contador} / {meta}
                </Text>
              </View>
            </View>

            <View style={localStyles.progressHeaderRow}>
              <Text style={[localStyles.progressLabel, { color: paleta.textoSuave }]}>
                Evolução
              </Text>
              <Text style={[localStyles.progressPercent, { color: paleta.primaria }]}>
                {progressoArredondado}%
              </Text>
            </View>

            <View style={[localStyles.progressTrack, { backgroundColor: paleta.trilha }]}>
              <View
                style={[
                  localStyles.progressFill,
                  {
                    width: `${progresso}%`,
                    backgroundColor: contador >= meta ? paleta.sucesso : paleta.primaria,
                  },
                ]}
              />
            </View>

            <View
              style={[
                localStyles.motivationBox,
                {
                  backgroundColor:
                    contador >= meta ? paleta.sucessoSuave : paleta.avisoSuave,
                  borderColor:
                    contador >= meta
                      ? isDark
                        ? "rgba(34,164,71,0.25)"
                        : "#D1FAE5"
                      : isDark
                        ? "rgba(245,158,11,0.25)"
                        : "#FDE68A",
                },
              ]}
            >
              <Text
                style={[
                  localStyles.motivationText,
                  { color: contador >= meta ? paleta.sucesso : paleta.texto },
                ]}
              >
                {obterMensagemProgresso()}
              </Text>
            </View>
          </View>

          {/* CONTROLES DO CONTADOR */}
          <View style={localStyles.sectionBlock}>
            <Text style={[localStyles.blockTitle, { color: paleta.texto }]}>
              Controle rápido
            </Text>
            <Text style={[localStyles.blockSubtitle, { color: paleta.textoSuave }]}>
              Atualize sua contagem com um toque.
            </Text>

            <View style={localStyles.controlsRow}>
              <Pressable
                disabled={contador === 0}
                onPress={diminuir}
                style={({ pressed }) => [
                  localStyles.controlButton,
                  localStyles.controlButtonSecondary,
                  {
                    backgroundColor: paleta.superficie,
                    borderColor: paleta.borda,
                    opacity: contador === 0 ? 0.5 : pressed ? 0.85 : 1,
                  },
                ]}
              >
                <View
                  style={[
                    localStyles.controlIcon,
                    { backgroundColor: isDark ? tema.visor : "#F1F5F9" },
                  ]}
                >
                  <Text style={[localStyles.controlIconText, { color: paleta.texto }]}>
                    −
                  </Text>
                </View>
                <Text style={[localStyles.controlLabel, { color: paleta.texto }]}>
                  Diminuir
                </Text>
              </Pressable>

              <Pressable
                onPress={aumentar}
                style={({ pressed }) => [
                  localStyles.controlButton,
                  localStyles.controlButtonPrimary,
                  {
                    backgroundColor: paleta.primaria,
                    borderColor: paleta.primaria,
                    opacity: pressed ? 0.9 : 1,
                  },
                ]}
              >
                <View
                  style={[
                    localStyles.controlIcon,
                    { backgroundColor: "rgba(255,255,255,0.18)" },
                  ]}
                >
                  <Text style={[localStyles.controlIconText, { color: "#FFFFFF" }]}>
                    +
                  </Text>
                </View>
                <View>
                  <Text style={[localStyles.controlLabel, { color: "#FFFFFF" }]}>
                    Adicionar
                  </Text>
                  <Text style={localStyles.controlHint}>Registrar progresso</Text>
                </View>
              </Pressable>
            </View>
          </View>

          {/* ACESSO ÀS FUNCIONALIDADES */}
          <View style={localStyles.sectionBlock}>
            <Text style={[localStyles.blockTitle, { color: paleta.texto }]}>
              Funcionalidades
            </Text>
            <Text style={[localStyles.blockSubtitle, { color: paleta.textoSuave }]}>
              Acesse as áreas principais do aplicativo.
            </Text>

            <Pressable
              onPress={() => navigation.navigate("Tarefas")}
              style={({ pressed }) => [
                localStyles.featureCard,
                localStyles.featureCardHighlight,
                {
                  backgroundColor: temaRoxo
                    ? "rgba(124,58,237,0.18)"
                    : isDark
                      ? "rgba(37,99,235,0.16)"
                      : "#EFF6FF",
                  borderColor: temaRoxo
                    ? "rgba(167,139,250,0.45)"
                    : isDark
                      ? "rgba(96,165,250,0.35)"
                      : "#BFDBFE",
                  shadowColor: paleta.sombra,
                  opacity: pressed ? 0.94 : 1,
                },
              ]}
            >
              <View style={localStyles.featureLeft}>
                <View
                  style={[
                    localStyles.featureIconWrap,
                    { backgroundColor: paleta.primaria },
                  ]}
                >
                  <Text style={localStyles.featureIconText}>✓</Text>
                </View>
                <View style={{ flex: 1 }}>
                  <View style={localStyles.featureTitleRow}>
                    <Text style={[localStyles.featureTitle, { color: paleta.texto }]}>
                      Gerenciador de Tarefas
                    </Text>
                    <View
                      style={[
                        localStyles.featureBadge,
                        { backgroundColor: paleta.primaria },
                      ]}
                    >
                      <Text style={localStyles.featureBadgeText}>Principal</Text>
                    </View>
                  </View>
                  <Text style={[localStyles.featureDescription, { color: paleta.textoSuave }]}>
                    Organize tarefas, acompanhe status e produtividade.
                  </Text>
                </View>
              </View>
              <Text style={[localStyles.featureArrow, { color: paleta.primaria }]}>›</Text>
            </Pressable>

            <Pressable
              onPress={() => navigation.navigate("API")}
              style={({ pressed }) => [
                localStyles.featureCard,
                {
                  backgroundColor: paleta.superficie,
                  borderColor: paleta.borda,
                  shadowColor: paleta.sombra,
                  opacity: pressed ? 0.94 : 1,
                },
              ]}
            >
              <View style={localStyles.featureLeft}>
                <View
                  style={[
                    localStyles.featureIconWrap,
                    { backgroundColor: isDark ? tema.visor : "#F1F5F9" },
                  ]}
                >
                  <Text style={[localStyles.featureIconTextDark, { color: paleta.primaria }]}>
                    ⇄
                  </Text>
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={[localStyles.featureTitle, { color: paleta.texto }]}>
                    Consultar API
                  </Text>
                  <Text style={[localStyles.featureDescription, { color: paleta.textoSuave }]}>
                    Veja usuários e publicações carregados da API.
                  </Text>
                </View>
              </View>
              <Text style={[localStyles.featureArrow, { color: paleta.textoSuave }]}>›</Text>
            </Pressable>

            <Pressable
              onPress={abrirResumo}
              style={({ pressed }) => [
                localStyles.featureCard,
                {
                  backgroundColor: paleta.superficie,
                  borderColor: paleta.borda,
                  shadowColor: paleta.sombra,
                  opacity: pressed ? 0.94 : 1,
                },
              ]}
            >
              <View style={localStyles.featureLeft}>
                <View
                  style={[
                    localStyles.featureIconWrap,
                    { backgroundColor: isDark ? tema.visor : "#F1F5F9" },
                  ]}
                >
                  <Text style={[localStyles.featureIconTextDark, { color: paleta.primaria }]}>
                    ◔
                  </Text>
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={[localStyles.featureTitle, { color: paleta.texto }]}>
                    Resumo da Meta
                  </Text>
                  <Text style={[localStyles.featureDescription, { color: paleta.textoSuave }]}>
                    Confira o panorama atual do seu progresso.
                  </Text>
                </View>
              </View>
              <Text style={[localStyles.featureArrow, { color: paleta.textoSuave }]}>›</Text>
            </Pressable>

            <Pressable
              onPress={() => navigation.navigate("Historico")}
              style={({ pressed }) => [
                localStyles.featureCard,
                {
                  backgroundColor: paleta.superficie,
                  borderColor: paleta.borda,
                  shadowColor: paleta.sombra,
                  opacity: pressed ? 0.94 : 1,
                },
              ]}
            >
              <View style={localStyles.featureLeft}>
                <View
                  style={[
                    localStyles.featureIconWrap,
                    { backgroundColor: isDark ? tema.visor : "#F1F5F9" },
                  ]}
                >
                  <Text style={[localStyles.featureIconTextDark, { color: paleta.primaria }]}>
                    ↻
                  </Text>
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={[localStyles.featureTitle, { color: paleta.texto }]}>
                    Histórico
                  </Text>
                  <Text style={[localStyles.featureDescription, { color: paleta.textoSuave }]}>
                    Consulte, edite ou exclua resultados salvos.
                  </Text>
                </View>
              </View>
              <Text style={[localStyles.featureArrow, { color: paleta.textoSuave }]}>›</Text>
            </Pressable>
          </View>

          {/* AÇÕES SECUNDÁRIAS */}
          <View
            style={[
              localStyles.secondaryCard,
              {
                backgroundColor: paleta.superficie,
                borderColor: paleta.borda,
              },
            ]}
          >
            <Text style={[localStyles.blockTitle, { color: paleta.texto, marginBottom: 4 }]}>
              Ações rápidas
            </Text>
            <Text style={[localStyles.blockSubtitle, { color: paleta.textoSuave, marginBottom: 14 }]}>
              Opções secundárias para gerenciar sua sessão.
            </Text>

            <Pressable
              onPress={salvarNoHistorico}
              disabled={salvando}
              style={({ pressed }) => [
                localStyles.secondaryAction,
                {
                  borderColor: paleta.borda,
                  backgroundColor: paleta.superficieAlt,
                  opacity: salvando ? 0.7 : pressed ? 0.9 : 1,
                },
              ]}
            >
              <View style={localStyles.secondaryActionLeft}>
                <View
                  style={[
                    localStyles.secondaryIcon,
                    { backgroundColor: isDark ? "rgba(34,164,71,0.16)" : "#ECFDF3" },
                  ]}
                >
                  <Text style={[localStyles.secondaryIconText, { color: paleta.sucesso }]}>
                    ✓
                  </Text>
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={[localStyles.secondaryActionTitle, { color: paleta.texto }]}>
                    {salvando ? "Salvando resultado..." : "Salvar resultado"}
                  </Text>
                  <Text style={[localStyles.secondaryActionDesc, { color: paleta.textoSuave }]}>
                    Guarda o progresso atual no histórico.
                  </Text>
                </View>
              </View>
            </Pressable>

            <View style={localStyles.secondaryRow}>
              <Pressable
                onPress={confirmarZerar}
                style={({ pressed }) => [
                  localStyles.smallAction,
                  {
                    borderColor: paleta.borda,
                    backgroundColor: paleta.superficieAlt,
                    opacity: pressed ? 0.9 : 1,
                  },
                ]}
              >
                <Text style={[localStyles.smallActionIcon, { color: paleta.textoSuave }]}>
                  ↺
                </Text>
                <Text style={[localStyles.smallActionText, { color: paleta.texto }]}>
                  Zerar contador
                </Text>
              </Pressable>

              <Pressable
                onPress={trocarTema}
                style={({ pressed }) => [
                  localStyles.smallAction,
                  {
                    borderColor: paleta.borda,
                    backgroundColor: paleta.superficieAlt,
                    opacity: pressed ? 0.9 : 1,
                  },
                ]}
              >
                <Text style={[localStyles.smallActionIcon, { color: paleta.primaria }]}>
                  {obterIconeTema()}
                </Text>
                <Text style={[localStyles.smallActionText, { color: paleta.texto }]}>
                  {obterRotuloTema()}
                </Text>
              </Pressable>
            </View>

            {mensagemSalvamento !== "" && (
              <View
                style={[
                  localStyles.feedbackBox,
                  {
                    backgroundColor: mensagemSalvamento.includes("sucesso")
                      ? paleta.sucessoSuave
                      : isDark
                        ? "#3F1D1D"
                        : "#FEF2F2",
                    borderColor: mensagemSalvamento.includes("sucesso")
                      ? isDark
                        ? "rgba(34,164,71,0.25)"
                        : "#BBF7D0"
                      : isDark
                        ? "#7F1D1D"
                        : "#FECACA",
                  },
                ]}
              >
                <Text
                  style={[
                    localStyles.feedbackText,
                    {
                      color: mensagemSalvamento.includes("sucesso")
                        ? paleta.sucesso
                        : isDark
                          ? "#FCA5A5"
                          : colors.danger,
                    },
                  ]}
                >
                  {mensagemSalvamento}
                </Text>
              </View>
            )}
          </View>

          <Text style={[localStyles.footerText, { color: paleta.textoSuave }]}>
            Dica: defina uma meta diária e acompanhe sua evolução.
          </Text>
        </View>
      </ScrollView>
    </View>
  );
}

const localStyles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 28,
  },
  contentWrap: {
    width: "100%",
    maxWidth: 760,
    alignSelf: "center",
  },
  header: {
    marginBottom: 20,
  },
  headerTopRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    gap: 12,
    marginBottom: 14,
  },
  brandBlock: {
    flex: 1,
  },
  eyebrow: {
    fontSize: 12,
    fontWeight: "700",
    letterSpacing: 1.1,
    marginBottom: 6,
  },
  appName: {
    fontSize: 30,
    fontWeight: "800",
    lineHeight: 36,
  },
  headerBadge: {
    minWidth: 56,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 16,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  headerBadgeText: {
    fontSize: 14,
    fontWeight: "800",
  },
  greeting: {
    fontSize: 22,
    fontWeight: "700",
    marginBottom: 4,
  },
  headerSubtitle: {
    fontSize: 14,
    lineHeight: 21,
    maxWidth: 520,
  },
  nameFieldWrap: {
    marginTop: 14,
    borderWidth: 1,
    borderRadius: 16,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  nameFieldLabel: {
    fontSize: 11,
    fontWeight: "700",
    textTransform: "uppercase",
    letterSpacing: 0.6,
    marginBottom: 4,
  },
  nameInput: {
    fontSize: 16,
    fontWeight: "600",
    paddingVertical: 2,
  },
  heroCard: {
    borderRadius: 24,
    padding: 20,
    borderWidth: 1,
    marginBottom: 20,
    shadowOpacity: 0.06,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
    elevation: 2,
  },
  heroTopRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    gap: 12,
    marginBottom: 18,
  },
  sectionLabel: {
    fontSize: 13,
    fontWeight: "600",
    marginBottom: 4,
    textTransform: "uppercase",
    letterSpacing: 0.4,
  },
  heroTitle: {
    fontSize: 22,
    fontWeight: "800",
  },
  statusPill: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 999,
    borderWidth: 1,
  },
  statusPillText: {
    fontSize: 12,
    fontWeight: "700",
  },
  progressNumbersRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-end",
    gap: 16,
    marginBottom: 18,
  },
  counterValue: {
    fontSize: 48,
    fontWeight: "800",
    lineHeight: 52,
  },
  counterLabel: {
    fontSize: 14,
    marginTop: 4,
  },
  metaBox: {
    alignItems: "flex-end",
  },
  metaLabel: {
    fontSize: 13,
    marginBottom: 4,
  },
  metaValue: {
    fontSize: 20,
    fontWeight: "800",
  },
  progressHeaderRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 10,
  },
  progressLabel: {
    fontSize: 13,
    fontWeight: "600",
  },
  progressPercent: {
    fontSize: 14,
    fontWeight: "800",
  },
  progressTrack: {
    height: 12,
    borderRadius: 999,
    overflow: "hidden",
  },
  progressFill: {
    height: "100%",
    borderRadius: 999,
  },
  motivationBox: {
    marginTop: 16,
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderRadius: 14,
    borderWidth: 1,
  },
  motivationText: {
    fontSize: 14,
    lineHeight: 20,
    fontWeight: "600",
  },
  sectionBlock: {
    marginBottom: 20,
  },
  blockTitle: {
    fontSize: 18,
    fontWeight: "800",
    marginBottom: 4,
  },
  blockSubtitle: {
    fontSize: 13,
    lineHeight: 19,
    marginBottom: 14,
  },
  controlsRow: {
    flexDirection: "row",
    gap: 12,
  },
  controlButton: {
    minHeight: 68,
    borderRadius: 18,
    borderWidth: 1,
    paddingHorizontal: 16,
    paddingVertical: 14,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  controlButtonSecondary: {
    flex: 0.9,
  },
  controlButtonPrimary: {
    flex: 1.1,
  },
  controlIcon: {
    width: 38,
    height: 38,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  controlIconText: {
    fontSize: 22,
    fontWeight: "700",
    lineHeight: 24,
  },
  controlLabel: {
    fontSize: 16,
    fontWeight: "800",
  },
  controlHint: {
    color: "rgba(255,255,255,0.82)",
    fontSize: 12,
    marginTop: 2,
    fontWeight: "500",
  },
  featureCard: {
    borderRadius: 18,
    borderWidth: 1,
    padding: 16,
    marginBottom: 12,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
    shadowOpacity: 0.04,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
    elevation: 1,
  },
  featureCardHighlight: {
    paddingVertical: 18,
  },
  featureLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    flex: 1,
  },
  featureIconWrap: {
    width: 48,
    height: 48,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  featureIconText: {
    color: "#FFFFFF",
    fontSize: 22,
    fontWeight: "800",
  },
  featureIconTextDark: {
    fontSize: 20,
    fontWeight: "800",
  },
  featureTitleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    flexWrap: "wrap",
    marginBottom: 3,
  },
  featureTitle: {
    fontSize: 16,
    fontWeight: "800",
  },
  featureBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 999,
  },
  featureBadgeText: {
    color: "#FFFFFF",
    fontSize: 10,
    fontWeight: "800",
    textTransform: "uppercase",
    letterSpacing: 0.3,
  },
  featureDescription: {
    fontSize: 13,
    lineHeight: 19,
    paddingRight: 8,
  },
  featureArrow: {
    fontSize: 28,
    lineHeight: 28,
    fontWeight: "300",
    marginLeft: 4,
  },
  secondaryCard: {
    borderRadius: 20,
    borderWidth: 1,
    padding: 16,
    marginBottom: 8,
  },
  secondaryAction: {
    borderWidth: 1,
    borderRadius: 14,
    padding: 14,
    marginBottom: 12,
  },
  secondaryActionLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  secondaryIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  secondaryIconText: {
    fontSize: 18,
    fontWeight: "800",
  },
  secondaryActionTitle: {
    fontSize: 15,
    fontWeight: "700",
    marginBottom: 2,
  },
  secondaryActionDesc: {
    fontSize: 12,
    lineHeight: 17,
  },
  secondaryRow: {
    flexDirection: "row",
    gap: 10,
  },
  smallAction: {
    flex: 1,
    minHeight: 52,
    borderWidth: 1,
    borderRadius: 14,
    paddingHorizontal: 12,
    paddingVertical: 12,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  smallActionIcon: {
    fontSize: 16,
    fontWeight: "700",
  },
  smallActionText: {
    fontSize: 13,
    fontWeight: "700",
  },
  feedbackBox: {
    marginTop: 14,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 12,
    borderWidth: 1,
  },
  feedbackText: {
    fontSize: 13,
    lineHeight: 18,
    fontWeight: "600",
    textAlign: "center",
  },
  footerText: {
    marginTop: 16,
    textAlign: "center",
    fontSize: 12,
    lineHeight: 18,
  },
});
