
package com.rabbitstore.config;

import com.cloudinary.Cloudinary;
import com.cloudinary.utils.ObjectUtils;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/admin/cloudinary")
@RequiredArgsConstructor
public class CloudinaryController {

    private final Cloudinary cloudinary;

    @GetMapping("/signature")
    public Map<String, Object> generateUploadSignature() {
        long timestamp = System.currentTimeMillis() / 1000;

        Map<String, Object> params = ObjectUtils.asMap(
                "timestamp", timestamp,
                "folder", "rabbit-store/products"
        );

        Map<String, Object> response = new java.util.HashMap<>();
        response.put("signature", cloudinary.apiSignRequest(
                params,
                cloudinary.config.apiSecret
        ));
        response.put("timestamp", timestamp);
        response.put("apiKey", cloudinary.config.apiKey);
        response.put("cloudName", cloudinary.config.cloudName);
        response.put("folder", "rabbit-store/products");

        return response;
    }
}
