// COMPONENTE CAMPO TEXTO PADRONIZADO
import { View, Text, TextInput } from "react-native";

export default function CampoTexto({ titulo, valor, aoAlterar, placeholder }) {
  return (
    <View style={{ marginBottom: 15 }}>
      <Text style={{ fontWeight: "bold", marginBottom: 6 }}>{titulo}</Text>

      <TextInput
        value={valor}
        onChangeText={aoAlterar}
        placeholder={placeholder}
        style={{
          borderWidth: 1,
          borderColor: "#CBD5E1",
          borderRadius: 10,
          padding: 12,
        }}
      />
    </View>
  );
}
