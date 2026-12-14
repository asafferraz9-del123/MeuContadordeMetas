// COMPONENTE: PADRONIZAÇÕES DOS BOTÕES
import { Pressable, Text } from "react-native";

export default function MeuBotao({ titulo, cor, onPress }) {
  return (
    <Pressable
      onPress={onPress}
      style={{
        backgroundColor: cor,
        padding: 14,
        borderRadius: 10,
        alignItems: "center",
      }}
    >
      <Text
        style={{
          color: "#FFFFFF",
          fontWeight: "bold",
        }}
      >
        {titulo}
      </Text>
    </Pressable>
  );
}
