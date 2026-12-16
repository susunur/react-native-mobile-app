import { Tabs } from "expo-router";

export default function Layout() {
  return (
    <Tabs>
      <Tabs.Screen
        name="index"
        options={{
          title: "Ana Sayfa",
          headerStyle: {
            backgroundColor: "#f4511e",
          },
        }}
      />
    </Tabs>
  );
}