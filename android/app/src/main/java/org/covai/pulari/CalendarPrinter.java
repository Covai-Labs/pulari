package org.covai.pulari;

import android.print.PrintAttributes;
import android.print.PrintManager;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

@CapacitorPlugin(name = "CalendarPrinter")
public class CalendarPrinter extends Plugin {
    @PluginMethod
    public void print(PluginCall call) {
        getActivity().runOnUiThread(() -> {
            PrintManager manager = getActivity().getSystemService(PrintManager.class);
            if (manager == null) {
                call.reject("No print service");
                return;
            }
            String title = call.getString("title", "Pulari");
            PrintAttributes.MediaSize size = call.getBoolean("a3", false)
                ? PrintAttributes.MediaSize.ISO_A3 : PrintAttributes.MediaSize.ISO_A4;
            PrintAttributes attributes = new PrintAttributes.Builder()
                .setMediaSize(call.getBoolean("portrait", false) ? size.asPortrait() : size.asLandscape())
                .build();
            try {
                manager.print(title, getBridge().getWebView().createPrintDocumentAdapter(title), attributes);
                call.resolve();
            } catch (RuntimeException error) {
                call.reject("Unable to start printing", error);
            }
        });
    }
}
