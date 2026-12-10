package com.rokid.relayhud

import org.junit.Assert.assertEquals
import org.junit.Assert.assertTrue
import org.junit.Test

class KoreanTest {
    @Test fun defaultLanguageIsKorean() {
        assertEquals("ko", DEFAULT_CONFIG.lang)
        assertEquals("ko", parseConfig("""{"serverUrl":"ws://x"}""").lang)
        assertEquals("ko", parseConfigQr("RCLAUDE:url=ws://y;token=t")!!.lang)
    }
    @Test fun eachSupportedLanguageIsKept() {
        for (l in listOf("ko", "en", "zh")) {
            assertEquals(l, parseConfig("""{"serverUrl":"ws://x","lang":"$l"}""").lang)
            assertEquals(l, parseConfigQr("RCLAUDE:url=ws://y;lang=$l")!!.lang)
        }
    }
    @Test fun koreanStringsAreAllNonEmpty() {
        val ko = strings("ko")
        for (f in Strings::class.java.declaredFields) {
            f.isAccessible = true
            val v = f.get(ko)
            if (v is String) assertTrue("empty: ${f.name}", v.isNotBlank())
        }
        assertTrue(ko != strings("en") && ko != strings("zh"))
    }
    @Test fun koreanVoiceCommands() {
        assertTrue(matchesNewSession("새 대화", "ko"))
        assertTrue(matchesExit("종료", "ko"))
        assertTrue(matchesWifi("와이파이", "ko"))
        assertTrue(matchesLangSwitch("언어 바꿔"))
    }
    @Test fun languageSwitchTogglesKoreanAndEnglish() {
        assertEquals("en", nextLang("ko"))
        assertEquals("ko", nextLang("en"))
        assertEquals("ko", nextLang("zh"))
    }
}
