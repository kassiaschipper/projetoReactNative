import React, { useMemo, useState } from "react";
import {
  Alert,
  FlatList,
  Keyboard,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

function clamp(n, min, max) {
  return Math.max(min, Math.min(max, n));
}

function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
function makeBalancedTeams(students, teamCount) {
  if (teamCount <= 0) return [];

  const randomized = shuffle(students);

  const sorted = [...randomized].sort((a, b) => b.skill - a.skill);

  const teams = Array.from({ length: teamCount }, () => ({
    id: cryptoRandomId(),
    members: [],
    totalSkill: 0,
  }));

  let idx = 0;
  let dir = 1;

  for (const s of sorted) {
    teams[idx].members.push(s);
    teams[idx].totalSkill += s.skill;

    if (teamCount === 1) continue;

    if (dir === 1) {
      if (idx === teamCount - 1) {
        dir = -1;
      } else {
        idx += 1;
      }
    } else {
      if (idx === 0) {
        dir = 1;
      } else {
        idx -= 1;
      }
    }
  }

  return teams;
}

function cryptoRandomId() {
  return `${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

export default function App() {
  const [students, setStudents] = useState([]);
  const [name, setName] = useState("");
  const [skillText, setSkillText] = useState("3");

  const [teamCountText, setTeamCountText] = useState("2");
  const [teams, setTeams] = useState([]);

  const totalStudents = students.length;

  const canGenerate = useMemo(() => {
    const teamCount = parseInt(teamCountText, 10);
    return totalStudents >= 2 && Number.isFinite(teamCount) && teamCount >= 2 && teamCount <= totalStudents;
  }, [teamCountText, totalStudents]);

  function addStudent() {
    const trimmed = name.trim();
    if (!trimmed) {
      Alert.alert("Nome obrigatório", "Digite o nome do aluno.");
      return;
    }

    const skill = clamp(parseInt(skillText || "0", 10) || 0, 1, 5);

    const newStudent = {
      id: cryptoRandomId(),
      name: trimmed,
      skill,
    };

    setStudents((prev) => [...prev, newStudent]);
    setName("");
    setSkillText("3");
    setTeams([]);
    Keyboard.dismiss();
  }

  function removeStudent(id) {
    setStudents((prev) => prev.filter((s) => s.id !== id));
    setTeams([]);
  }

  function clearAll() {
    Alert.alert("Limpar tudo?", "Isso remove todos os alunos cadastrados.", [
      { text: "Cancelar", style: "cancel" },
      {
        text: "Limpar",
        style: "destructive",
        onPress: () => {
          setStudents([]);
          setTeams([]);
        },
      },
    ]);
  }

  function generateTeams() {
    const teamCount = parseInt(teamCountText, 10);

    if (!Number.isFinite(teamCount) || teamCount < 2) {
      Alert.alert("Quantidade inválida", "Informe pelo menos 2 times.");
      return;
    }
    if (teamCount > students.length) {
      Alert.alert("Quantidade inválida", "Não dá para ter mais times do que alunos.");
      return;
    }

    const result = makeBalancedTeams(students, teamCount);
    setTeams(result);
  }

  function generateRandomTeams() {
    const teamCount = parseInt(teamCountText, 10);
    if (!Number.isFinite(teamCount) || teamCount < 2 || teamCount > students.length) {
      Alert.alert("Quantidade inválida", "Ajuste a quantidade de times.");
      return;
    }

    const shuffled = shuffle(students);
    const teamsArr = Array.from({ length: teamCount }, () => ({
      id: cryptoRandomId(),
      members: [],
      totalSkill: 0,
    }));

    shuffled.forEach((s, i) => {
      const t = i % teamCount;
      teamsArr[t].members.push(s);
      teamsArr[t].totalSkill += s.skill;
    });

    setTeams(teamsArr);
  }

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.container}>
        <Text style={styles.title}>Formador de Times</Text>
        <Text style={styles.subtitle}>
          Cadastre alunos + habilidade (1–5) e gere times rapidamente.
        </Text>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Adicionar aluno</Text>

          <Text style={styles.label}>Nome</Text>
          <TextInput
            value={name}
            onChangeText={setName}
            placeholder="Ex: Ana"
            style={styles.input}
            returnKeyType="done"
          />

          <Text style={styles.label}>Habilidade (1 a 5)</Text>
          <TextInput
            value={skillText}
            onChangeText={(t) => setSkillText(t.replace(/[^\d]/g, ""))}
            placeholder="3"
            keyboardType="number-pad"
            style={styles.input}
          />

          <TouchableOpacity style={styles.primaryBtn} onPress={addStudent}>
            <Text style={styles.primaryBtnText}>Adicionar</Text>
          </TouchableOpacity>

          <View style={styles.rowBetween}>
            <Text style={styles.muted}>Total: {students.length} aluno(s)</Text>
            <TouchableOpacity onPress={clearAll}>
              <Text style={styles.dangerText}>Limpar tudo</Text>
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Alunos cadastrados</Text>

          {students.length === 0 ? (
            <Text style={styles.muted}>Nenhum aluno ainda.</Text>
          ) : (
            <FlatList
              data={students}
              keyExtractor={(item) => item.id}
              scrollEnabled={false}
              ItemSeparatorComponent={() => <View style={styles.sep} />}
              renderItem={({ item }) => (
                <View style={styles.studentRow}>
                  <View>
                    <Text style={styles.studentName}>{item.name}</Text>
                    <Text style={styles.muted}>Habilidade: {item.skill}</Text>
                  </View>
                  <TouchableOpacity onPress={() => removeStudent(item.id)}>
                    <Text style={styles.dangerText}>Remover</Text>
                  </TouchableOpacity>
                </View>
              )}
            />
          )}
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Gerar equipes</Text>

          <Text style={styles.label}>Quantidade de times</Text>
          <TextInput
            value={teamCountText}
            onChangeText={(t) => setTeamCountText(t.replace(/[^\d]/g, ""))}
            placeholder="2"
            keyboardType="number-pad"
            style={styles.input}
          />

          <View style={styles.rowGap}>
            <TouchableOpacity
              style={[styles.primaryBtn, !canGenerate && styles.disabledBtn]}
              onPress={generateTeams}
              disabled={!canGenerate}
            >
              <Text style={styles.primaryBtnText}>Gerar (balanceado)</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.secondaryBtn, !(students.length >= 2) && styles.disabledBtn]}
              onPress={generateRandomTeams}
              disabled={!(students.length >= 2)}
            >
              <Text style={styles.secondaryBtnText}>Gerar (aleatório)</Text>
            </TouchableOpacity>
          </View>

          {!canGenerate && students.length >= 2 ? (
            <Text style={styles.hint}>
              Dica: a quantidade de times precisa ser ≥ 2 e ≤ número de alunos.
            </Text>
          ) : null}
        </View>

        {teams.length > 0 ? (
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Resultado</Text>

            {teams.map((t, idx) => (
              <View key={t.id} style={styles.teamBox}>
                <View style={styles.rowBetween}>
                  <Text style={styles.teamTitle}>Time {idx + 1}</Text>
                  <Text style={styles.muted}>Força total: {t.totalSkill}</Text>
                </View>

                {t.members.length === 0 ? (
                  <Text style={styles.muted}>Sem membros</Text>
                ) : (
                  t.members.map((m) => (
                    <Text key={m.id} style={styles.member}>
                      • {m.name} (hab. {m.skill})
                    </Text>
                  ))
                )}
              </View>
            ))}
          </View>
        ) : null}

        <Text style={styles.footer}>
          Primeira versão
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: "#0b0f14" },
  container: { padding: 16, gap: 12 },
  title: { color: "white", fontSize: 22, fontWeight: "700" },
  subtitle: { color: "#b9c2cf", marginBottom: 4 },
  card: {
    backgroundColor: "#121a24",
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    borderColor: "#1f2a38",
    gap: 10,
  },
  cardTitle: { color: "white", fontSize: 16, fontWeight: "700" },
  label: { color: "#b9c2cf", fontSize: 12 },
  input: {
    backgroundColor: "#0b0f14",
    borderWidth: 1,
    borderColor: "#1f2a38",
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    color: "white",
  },
  primaryBtn: {
    backgroundColor: "#3b82f6",
    borderRadius: 14,
    paddingVertical: 12,
    alignItems: "center",
  },
  primaryBtnText: { color: "white", fontWeight: "700" },
  secondaryBtn: {
    backgroundColor: "transparent",
    borderWidth: 1,
    borderColor: "#3b82f6",
    borderRadius: 14,
    paddingVertical: 12,
    alignItems: "center",
  },
  secondaryBtnText: { color: "#9dc1ff", fontWeight: "700" },
  disabledBtn: { opacity: 0.45 },
  rowBetween: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  rowGap: { gap: 10 },
  muted: { color: "#b9c2cf" },
  dangerText: { color: "#ff6b6b", fontWeight: "600" },
  sep: { height: 1, backgroundColor: "#1f2a38" },
  studentRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  studentName: { color: "white", fontWeight: "700" },
  hint: { color: "#b9c2cf", fontSize: 12 },
  teamBox: {
    marginTop: 10,
    padding: 12,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "#1f2a38",
    backgroundColor: "#0b0f14",
  },
  teamTitle: { color: "white", fontWeight: "800" },
  member: { color: "white", marginTop: 6 },
  footer: { color: "#7f8a9a", fontSize: 12, marginTop: 6, marginBottom: 18 },
});