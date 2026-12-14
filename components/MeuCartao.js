import { View } from "react-native";
import { useAppContext } from "../contexts/AppContext";

export default function MeuCartao({ children, style }) {
  const { tema } = useAppContext();

  return (
    <View
      style={[
        {
          backgroundColor: tema.surface,
          padding: 20,
          borderRadius: 18,
          marginBottom: 15,
          elevation: 3,
          borderWidth: 1,
          borderColor: tema.border,
          shadowColor: "#000000",
          shadowOpacity: 0.08,
          shadowRadius: 6,
          shadowOffset: { width: 0, height: 2 },
        },
        style,
      ]}
    >
      {children}
    </View>
  );
}
