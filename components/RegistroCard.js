import { Text, Pressable, View } from "react-native";

import MeuCartao from "./MeuCartao";

import { colors } from "../colors";
import { useAppContext } from "../contexts/AppContext";

export default function RegistroCard({ registro, aoEditar, aoExcluir }) {
  const { tema } = useAppContext();

  return (
    <MeuCartao>
      {/* NOME DO USUÁRIO */}

      <Text
        style={{
          fontSize: 17,
          fontWeight: "bold",
          color: tema.text,
          marginBottom: 8,
        }}
      >
        {registro.nome}
      </Text>

      {/* RESULTADO */}

      <Text style={{ color: tema.subtitle }}>
        Resultado: {registro.contador} / {registro.meta}
      </Text>

      {/* PROGRESSO */}

      <Text style={{ color: tema.subtitle }}>Progresso: {registro.progresso}%</Text>

      {/* DATA */}

      <Text
        style={{
          color: tema.subtitle,
          fontSize: 12,
          marginTop: 8,
        }}
      >
        Data: {new Date(registro.data).toLocaleString("pt-BR")}
      </Text>

      {/* BOTÕES */}

      <View
        style={{
          flexDirection: "row",
          marginTop: 12,
        }}
      >
        {/* EDITAR */}

        <Pressable
          style={{
            flex: 1,
            backgroundColor: colors.primary,
            padding: 10,
            borderRadius: 8,
            marginRight: 5,
            alignItems: "center",
          }}
          onPress={aoEditar}
        >
          <Text style={{ color: "#FFFFFF", fontWeight: "bold" }}>Editar</Text>
        </Pressable>

        {/* EXCLUIR */}

        <Pressable
          style={{
            flex: 1,
            backgroundColor: colors.danger,
            padding: 10,
            borderRadius: 8,
            marginLeft: 5,
            alignItems: "center",
          }}
          onPress={aoExcluir}
        >
          <Text style={{ color: "#FFFFFF", fontWeight: "bold" }}>Excluir</Text>
        </Pressable>
      </View>
    </MeuCartao>
  );
}
