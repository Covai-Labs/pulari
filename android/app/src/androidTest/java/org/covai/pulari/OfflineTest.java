package org.covai.pulari;

import static org.junit.Assert.assertEquals;
import static org.junit.Assert.assertTrue;

import android.content.Context;
import android.content.pm.PackageManager;
import androidx.test.ext.junit.runners.AndroidJUnit4;
import androidx.test.platform.app.InstrumentationRegistry;
import java.io.InputStream;
import org.junit.Test;
import org.junit.runner.RunWith;

@RunWith(AndroidJUnit4.class)
public class OfflineTest {
    @Test
    public void debugBuildHasLocalCalendarWithoutNetworkAccess() throws Exception {
        Context app = InstrumentationRegistry.getInstrumentation().getTargetContext();
        assertEquals("org.covai.pulari.debug", app.getPackageName());
        assertEquals(PackageManager.PERMISSION_DENIED, app.checkSelfPermission("android.permission.INTERNET"));
        for (String asset : new String[]{"public/index.html", "public/cities.json"}) {
            try (InputStream stream = app.getAssets().open(asset)) {
                assertTrue(stream.read() != -1);
            }
        }
    }
}
