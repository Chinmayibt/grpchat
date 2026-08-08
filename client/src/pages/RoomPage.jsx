import { useState, useEffect, useRef, useCallback } from 'react'
import { useParams } from 'react-router-dom'
import { io } from 'socket.io-client'
import styles from './RoomPage.module.css'

const EMOJIS = ['👍', '❤️', '😂', '😮', '😢', '😡']

export default function RoomPage() {
  const { roomCode } = useParams()
  const [username, setUsername] = useState('')
  const [joinedRoom, setJoinedRoom] = useState(false)
  const [messages, setMessages] = useState([])
  const [inputVal, setInputVal] = useState('')
  const [usernameInput, setUsernameInput] = useState('')
  const socketRef = useRef(null)
  const messagesEndRef = useRef(null)

  // Connect socket once
  useEffect(() => {
    const socket = io(window.location.origin, { transports: ['websocket', 'polling'] })
    socketRef.current = socket

    socket.on('message', (data) => {
      setMessages((prev) => [
        ...prev,
        { id: Date.now() + Math.random(), username: data.username, text: data.message, reaction: null },
      ])
    })

    return () => socket.disconnect()
  }, [])

  // Auto-scroll
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const handleJoin = () => {
    const name = usernameInput.trim()
    if (!name) return
    setUsername(name)
    setJoinedRoom(true)
    socketRef.current?.emit('join', { room_code: roomCode, username: name })
  }

  const handleSend = useCallback(() => {
    const msg = inputVal.trim()
    if (!msg) return
    socketRef.current?.emit('send_message', { room_code: roomCode, username, message: msg })
    setInputVal('')
  }, [inputVal, roomCode, username])

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  const handleReact = (msgId, emoji) => {
    setMessages((prev) =>
      prev.map((m) => (m.id === msgId ? { ...m, reaction: emoji, showPicker: false } : m))
    )
  }

  const handleDelete = (msgId) => {
    setMessages((prev) => prev.filter((m) => m.id !== msgId))
  }

  const togglePicker = (msgId) => {
    setMessages((prev) =>
      prev.map((m) => (m.id === msgId ? { ...m, showPicker: !m.showPicker } : { ...m, showPicker: false }))
    )
  }

  return (
    <div className={styles.page}>
      {/* Username modal */}
      {!joinedRoom && (
        <div className={styles.overlay} role="dialog" aria-modal="true" aria-label="Enter username">
          <div className={styles.modal}>
            <div className={styles.modalIcon} aria-hidden="true">🩸</div>
            <h2 className={styles.modalTitle}>Join Room</h2>
            <p className={styles.modalSub}>Room code: <strong className={styles.code}>{roomCode}</strong></p>
            <input
              className={styles.modalInput}
              type="text"
              placeholder="Enter your username"
              value={usernameInput}
              onChange={(e) => setUsernameInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleJoin()}
              autoFocus
            />
            <button className={styles.modalBtn} onClick={handleJoin}>
              Enter Room
            </button>
          </div>
        </div>
      )}

      {/* Header */}
      <header className={styles.header}>
        <div className={styles.headerLeft}>
          <span className={styles.pulse} aria-hidden="true" />
          <h1 className={styles.headerTitle}>HealthChat</h1>
        </div>
        <div className={styles.headerRight}>
          <span className={styles.roomBadge}>Room: {roomCode}</span>
          {username && <span className={styles.userBadge}>👤 {username}</span>}
        </div>
      </header>

      {/* Vitals bar */}
      <div className={styles.vitalsBar} aria-label="Live vitals">
        <VitalPill label="HR" value="72 bpm" icon="❤️" />
        <VitalPill label="SpO₂" value="98 %" icon="🫁" />
        <VitalPill label="BP" value="120/80" icon="🩸" />
        <VitalPill label="Temp" value="37 °C" icon="🌡️" />
      </div>

      {/* Messages */}
      <main className={styles.messages} aria-live="polite" aria-label="Chat messages">
        {messages.length === 0 && (
          <p className={styles.empty}>No messages yet. Say something!</p>
        )}
        {messages.map((msg) => (
          <MessageBubble
            key={msg.id}
            msg={msg}
            isSelf={msg.username === username}
            onReact={handleReact}
            onDelete={handleDelete}
            onTogglePicker={togglePicker}
          />
        ))}
        <div ref={messagesEndRef} />
      </main>

      {/* Input bar */}
      <div className={styles.inputBar}>
        <input
          className={styles.textInput}
          type="text"
          placeholder="Type a message…"
          value={inputVal}
          onChange={(e) => setInputVal(e.target.value)}
          onKeyDown={handleKeyDown}
          autoComplete="off"
          disabled={!joinedRoom}
        />
        <button
          className={styles.sendBtn}
          onClick={handleSend}
          disabled={!joinedRoom || !inputVal.trim()}
          aria-label="Send message"
        >
          Send
        </button>
      </div>
    </div>
  )
}

function MessageBubble({ msg, isSelf, onReact, onDelete, onTogglePicker }) {
  return (
    <div className={`${styles.bubble} ${isSelf ? styles.bubbleSelf : styles.bubbleOther}`}>
      <div className={styles.bubbleHeader}>
        <span className={styles.bubbleUser}>{msg.username}</span>
        <div className={styles.bubbleActions}>
          <button
            className={styles.actionBtn}
            title="React"
            onClick={() => onTogglePicker(msg.id)}
            aria-label="React to message"
          >😍</button>
          <button
            className={styles.actionBtn}
            title="Delete"
            onClick={() => onDelete(msg.id)}
            aria-label="Delete message"
          >🗑️</button>
        </div>
      </div>
      <p className={styles.bubbleText}>{msg.text}</p>
      {msg.reaction && (
        <span className={styles.reaction} aria-label={`Reaction: ${msg.reaction}`}>
          {msg.reaction}
        </span>
      )}
      {msg.showPicker && (
        <div className={styles.emojiPicker} role="group" aria-label="Emoji reactions">
          {EMOJIS.map((e) => (
            <button key={e} className={styles.emojiBtn} onClick={() => onReact(msg.id, e)} aria-label={e}>
              {e}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

function VitalPill({ label, value, icon }) {
  return (
    <div className={styles.vitalPill}>
      <span aria-hidden="true">{icon}</span>
      <span className={styles.vitalLabel}>{label}</span>
      <span className={styles.vitalValue}>{value}</span>
    </div>
  )
}
