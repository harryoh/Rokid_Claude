package com.rokid.relayhud

/** 新会话 / 退出 的语音口令集(含 whisper 常见同音变体),按语言匹配。 */
private val NEW_SESSION_ZH = setOf(
    "新会话", "新对话", "开新对话", "新的对话", "开始新对话",
    "新绘画", "新绘话", "新汇话", "新对画", "心会话",
)
private val NEW_SESSION_KO = setOf("새 대화", "새 세션", "새로 시작", "대화 초기화", "초기화", "리셋")
private val EXIT_KO = setOf("종료", "나가기", "앱 종료", "끝내기", "닫기")
private val WIFI_KO = setOf("와이파이", "와이파이 설정", "네트워크", "wifi", "wi-fi")
private val NEW_SESSION_EN = setOf("new session", "new chat", "new conversation", "start over", "reset")
private val EXIT_ZH = setOf("退出", "关闭", "退下", "推出", "退出程序", "关掉")
private val EXIT_EN = setOf("exit", "quit", "close", "exit app", "quit app")
// 打开系统 WiFi 面板的口令(随时可用的 WiFi 入口,含 whisper 常见变体)
private val WIFI_ZH = setOf("网络", "无线网", "wifi", "wi-fi", "网路", "连网", "wifi设置", "打开wifi", "无线网络")
private val WIFI_EN = setOf("wifi", "wi-fi", "wifi settings", "network", "open wifi", "wi fi")
// 切换界面语言的口令:中英合一、语言无关(最需切换者正被困在另一种语言里)。
// 整句精确匹配避免「把代码语言换成 Python」这类误触;真机上把听错的变体往里补。
private val LANG_SWITCH = setOf(
    "切换语言", "切语言", "换语言", "换个语言", "语言切换", "切换中英文", "中英切换",
    "언어 바꿔", "언어 바꿔줘", "언어 바꾸기", "언어 변경", "언어 전환",
    "switch language", "change language", "switch lang", "toggle language", "language switch",
)

private fun norm(t: String) = t.trim().trim('。', '，', '!', '！', '.', ' ').lowercase()

fun matchesNewSession(text: String, lang: String): Boolean =
    (when (lang) { "en" -> NEW_SESSION_EN; "zh" -> NEW_SESSION_ZH; else -> NEW_SESSION_KO }).contains(norm(text))

fun matchesExit(text: String, lang: String): Boolean =
    (when (lang) { "en" -> EXIT_EN; "zh" -> EXIT_ZH; else -> EXIT_KO }).contains(norm(text))

fun matchesWifi(text: String, lang: String): Boolean =
    (when (lang) { "en" -> WIFI_EN; "zh" -> WIFI_ZH; else -> WIFI_KO }).contains(norm(text))

fun matchesLangSwitch(text: String): Boolean = LANG_SWITCH.contains(norm(text))
