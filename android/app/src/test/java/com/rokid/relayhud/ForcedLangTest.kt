package com.rokid.relayhud

import org.junit.Assert.assertEquals
import org.junit.Test

class ForcedLangTest {
    @Test fun appLanguageIsKoreanWhateverTheSavedConfigSays() {
        for (saved in listOf("en", "zh", "ko")) assertEquals("ko", appLang(saved))
    }
    @Test fun voiceLanguageSwitchStaysKorean() {
        assertEquals("ko", appLang(nextLang(appLang("en"))))
    }
}
