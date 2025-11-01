import React, { useState, useEffect, useRef } from 'react';
import { View, Text, Pressable, TextInput, StyleSheet } from 'react-native';

export default function ComponentTemporizador() {
  const [minutosInput, setMinutosInput] = useState('25');
  const [tempoInicialEmSegundos, setTempoInicialEmSegundos] = useState(25 * 60);
  const [segundosRestantes, setSegundosRestantes] = useState(25 * 60);
  const [ativo, setAtivo] = useState(false);
  const [sessoesCompletas, setSessoesCompletas] = useState(0);
  const [totalEstudado, setTotalEstudado] = useState(0);
  const [showFinished, setShowFinished] = useState(false);
  const [sessionCounted, setSessionCounted] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const intervalRef = useRef(null);
  const prevSegundosRef = useRef(segundosRestantes);

  const formatTempo = (segundos) => {
    const mm = String(Math.floor(segundos / 60)).padStart(2, '0');
    const ss = String(segundos % 60).padStart(2, '0');
    return `${mm}:${ss}`;
  };

  useEffect(() => {
    if (ativo) {
      intervalRef.current = setInterval(() => {
        setSegundosRestantes(prev => Math.max(prev - 1, 0));
      }, 1000);
    }
    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    };
  }, [ativo]);

  useEffect(() => {
    const prev = prevSegundosRef.current;

    if (prev > 0 && segundosRestantes === 0) {
      setAtivo(false);
      setSessoesCompletas(s => s + 1);
      setTotalEstudado(t => t + tempoInicialEmSegundos);
      setSessionCounted(true);
      setShowFinished(true);
    }
    prevSegundosRef.current = segundosRestantes;
  }, [segundosRestantes, tempoInicialEmSegundos]);


  const handleSetMinutes = () => {
    const m = parseInt(minutosInput, 10);
    if (!Number.isFinite(m) || m < 0 || minutosInput.trim() === '') {
      setErrorMessage('Insira um número de minutos válido.');
      return;
    }
    const secs = m * 60;
    setTempoInicialEmSegundos(secs);
    setSegundosRestantes(secs);
    setAtivo(false);
    setShowFinished(false);
    setErrorMessage('');
  };

  const handleStart = () => { if (segundosRestantes > 0) { setShowFinished(false); setAtivo(true); } };
  const handlePause = () => setAtivo(false);
  const handleReset = () => { setAtivo(false); setSegundosRestantes(tempoInicialEmSegundos); setShowFinished(false); };

  const timeStyle = segundosRestantes < 60 ? styles.timeDanger : styles.timeNormal;

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Temporizador</Text>

      {/* floating stats (always visible) */}
        {/* stats shown only in modal now */}
      <Text style={[styles.time, timeStyle]}>{formatTempo(segundosRestantes)}</Text>

      <TextInput
        value={minutosInput}
        onChangeText={(text) => {
          const sanitized = text.replace(/[^0-9]/g, '');
          setMinutosInput(sanitized);
          if (sanitized !== '') setErrorMessage('');
        }}
        keyboardType="numeric"
        placeholder="Minutos"
        style={styles.input}
        onSubmitEditing={handleSetMinutes}
      />
      {errorMessage ? <Text style={styles.errorText}>{errorMessage}</Text> : null}

      <View style={styles.row}>
        <Pressable style={styles.btn} onPress={handleStart}><Text style={styles.btnText}>Iniciar</Text></Pressable>
        <Pressable style={styles.btn} onPress={handlePause}><Text style={styles.btnText}>Pausar</Text></Pressable>
        <Pressable style={styles.btn} onPress={handleReset}><Text style={styles.btnText}>Redefinir</Text></Pressable>
      </View>

        {showFinished && (
          <View style={styles.modalOverlay}>
            <View style={[styles.modalContent, { zIndex: 1001 }]}> 
              <Text style={styles.modalTitle}>{sessionCounted ? 'Sessão finalizada!' : 'Sessão finalizada (não contabilizada)'} </Text>
              <Text style={styles.modalMessage}>
                {sessionCounted
                  ? `Bom trabalho — sua sessão foi contabilizada. Sessões: ${sessoesCompletas}, Tempo total: ${Math.floor(totalEstudado/60)} min (${totalEstudado} s)`
                  : `Sessão terminou, mas não foi contabilizada.`}
              </Text>
              <View style={styles.modalButtons}>
                <Pressable
                  style={[styles.modalBtn, { backgroundColor: '#1976d2' }]}
                  onPress={() => setShowFinished(false)}
                >
                  <Text style={styles.modalBtnText}>Fechar</Text>
                </Pressable>
                <Pressable
                  style={[styles.modalBtn, { backgroundColor: '#388e3c' }]}
                  onPress={() => { setShowFinished(false); setSegundosRestantes(tempoInicialEmSegundos); }}
                >
                  <Text style={styles.modalBtnText}>Reiniciar</Text>
                </Pressable>
              </View>
            </View>
          </View>
        )}

      </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, width: '100%', padding: 20, alignItems: 'center', justifyContent: 'center' },
  title: { fontSize: 22, marginBottom: 12 },
  time: { fontSize: 48, fontWeight: '700' },
  timeNormal: { color: '#222' },
  timeDanger: { color: '#c62828' },
  input: { borderWidth: 1, padding: 8, width: 120, textAlign: 'center', marginVertical: 12 },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center' },
  btn: { backgroundColor: '#1976d2', padding: 8, borderRadius: 6, marginHorizontal: 6 },
  btnText: { color: '#fff', fontWeight: '600' },
  stat: { marginTop: 10 },
  errorText: { color: '#c62828', marginTop: 6 },
  finishedBanner: {
    marginTop: 10,
    padding: 10,
    backgroundColor: '#fff3e0',
    borderRadius: 8,
    alignItems: 'center',
  },
  finishedText: { color: '#e65100', fontWeight: '600' },
  closeBtn: { marginTop: 8, backgroundColor: '#e65100', paddingHorizontal: 10, paddingVertical: 6, borderRadius: 6 },
  closeText: { color: '#fff' },
  /* modal overlay */
  modalOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.55)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 1000,
    elevation: 20,
    pointerEvents: 'auto',
  },
  modalContent: {
    width: '85%',
    maxWidth: 420,
    backgroundColor: '#fff',
    padding: 20,
    borderRadius: 10,
    alignItems: 'center',
  },
  modalTitle: { fontSize: 20, fontWeight: '700', marginBottom: 8 },
  modalMessage: { fontSize: 16, color: '#333', marginBottom: 12, textAlign: 'center' },
  modalButtons: { flexDirection: 'row', marginTop: 6 },
  modalBtn: { paddingVertical: 10, paddingHorizontal: 14, borderRadius: 8, marginHorizontal: 6 },
  modalBtnText: { color: '#fff', fontWeight: '600' },
  floatingStats: {
    position: 'absolute',
    top: 12,
    right: 12,
    backgroundColor: '#fff',
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#eee',
    zIndex: 1100,
    elevation: 22,
    alignItems: 'center',
  },
  floatingText: { fontSize: 12, fontWeight: '600' },
});