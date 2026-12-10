package com.rokid.relayhud

import org.junit.Assert.assertEquals
import org.junit.Test

class ConfigTest {
    @Test fun nullOrBlankJson_returnsLocalDefault() {
        val c = parseConfig(null)
        assertEquals("ws://localhost:8787", c.serverUrl)
        assertEquals("", c.token)
        assertEquals(DEFAULT_CONFIG, parseConfig("   "))
    }

    @Test fun parsesServerUrlAndToken() {
        val c = parseConfig("""{"serverUrl":"wss://abc.ngrok-free.dev","token":"s3cret"}""")
        assertEquals("wss://abc.ngrok-free.dev", c.serverUrl)
        assertEquals("s3cret", c.token)
    }

    @Test fun malformedJson_fallsBackToDefault() {
        assertEquals(DEFAULT_CONFIG, parseConfig("not json {"))
    }

    @Test fun parsesLang() {
        assertEquals("en", parseConfig("""{"serverUrl":"ws://x","token":"","lang":"en"}""").lang)
    }

    @Test fun defaultsLangToZh() {
        assertEquals("en", parseConfig("""{"serverUrl":"ws://x","token":""}""").lang)
    }

    @Test fun buildWsUrl_noToken_returnsHostUnchanged() {
        assertEquals("ws://localhost:8787", buildWsUrl("ws://localhost:8787", ""))
    }

    @Test fun buildWsUrl_withToken_appendsEncodedQuery() {
        assertEquals(
            "wss://abc.ngrok-free.dev/?token=a%2Bb",
            buildWsUrl("wss://abc.ngrok-free.dev", "a+b"),
        )
    }

    @Test fun buildWsUrl_withExistingQuery_appendsToken() {
        assertEquals(
            "wss://abc.ngrok-free.dev/ws?ngrok=true&token=a%2Bb",
            buildWsUrl("wss://abc.ngrok-free.dev/ws?ngrok=true", "a+b"),
        )
    }

    @Test fun buildWsUrl_keepsFragmentLast() {
        assertEquals(
            "wss://abc.ngrok-free.dev/ws?token=a%2Bb#frag",
            buildWsUrl("wss://abc.ngrok-free.dev/ws#frag", "a+b"),
        )
    }
}

class EnglishDefaultTest {
    @org.junit.Test fun defaultConfigIsEnglish() = org.junit.Assert.assertEquals("en", DEFAULT_CONFIG.lang)
    @org.junit.Test fun explicitZhStillHonoured() = org.junit.Assert.assertEquals("zh", parseConfig("""{"serverUrl":"ws://x","lang":"zh"}""").lang)
    @org.junit.Test fun qrExplicitZhStillHonoured() = org.junit.Assert.assertEquals("zh", parseConfigQr("RCLAUDE:url=ws://y;lang=zh")!!.lang)
}
